<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\SurveyAnswer;
use App\Models\PointTransaction;
use App\Models\PointRule;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Morilog\Jalali\Jalalian;

class SurveyController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        $surveys = Survey::active()
            ->where(function($q) use ($user) {
                $q->whereNull('required_club_id');
                if ($user->club_id !== null) {
                    $q->orWhere('required_club_id', '<=', $user->club_id);
                }
            })
            ->withCount('questions')
            ->withSum('questions', 'points')
            ->withCount(['answers as user_attempts_count' => function ($q) use ($user) {
                $q->where('user_id', $user->id);
            }])
            ->latest()
            ->get()
            ->map(function ($survey) use ($user) {
                return [
                    'id' => $survey->id,
                    'title' => $survey->title,
                    'slug' => $survey->slug,
                    'description' => $survey->description,
                    'type' => $survey->type,
                    'questions_count' => $survey->questions_count ?? 0,
                    'total_points' => $survey->questions_sum_points ?? 0,
                    'is_participated' => ($survey->user_attempts_count ?? 0) > 0,
                    'is_available' => $survey->isAvailable(),
                    'status_text' => $this->getSurveyStatusText($survey),
                    'starts_at_jalali' => $survey->starts_at_jalali,
                    'ends_at_jalali' => $survey->ends_at_jalali,
                ];
            });

        // دریافت تاریخچه آزمون‌های شرکت شده کاربر (فقط 20 مسابقه اخیر برای جلوگیری از لود سنگین)
        $recentSurveyIds = SurveyAnswer::where('user_id', $user->id)
            ->select('survey_id', DB::raw('MAX(submitted_at) as last_attempt'))
            ->groupBy('survey_id')
            ->orderBy('last_attempt', 'desc')
            ->take(20)
            ->pluck('survey_id');

        $history = SurveyAnswer::with(['survey', 'survey.questions'])
            ->where('user_id', $user->id)
            ->whereIn('survey_id', $recentSurveyIds)
            ->latest('submitted_at')
            ->get()
            ->groupBy('survey_id')
            ->map(function ($answers) {
                $firstAns = $answers->first();
                $survey = $firstAns->survey;

                $score = $answers->sum('score');
                $maxScore = $survey ? $survey->questions->sum('points') : 0;
                $percentage = $maxScore > 0 ? round(($score / $maxScore) * 100) : 0;

                return [
                    'id' => $survey->id,
                    'title' => $survey->title,
                    'type' => $survey->type === 'quiz' ? 'مسابقه' : 'نظرسنجی',
                    'submitted_at' => Jalalian::fromDateTime($firstAns->submitted_at)->format('Y/m/d H:i'),
                    'score' => $score,
                    'max_score' => $maxScore,
                    'percentage' => $percentage,
                    'is_quiz' => $survey->type === 'quiz'
                ];
            })
            ->values();

        return Inertia::render('Surveys/Index', [
            'surveys' => $surveys,
            'history' => $history
        ]);
    }

    private function getSurveyStatusText($survey)
    {
        if (!$survey->is_active) return 'غیرفعال';

        $now = now();
        if ($survey->starts_at && $survey->starts_at > $now) {
            return 'شروع نشده';
        }
        if ($survey->ends_at && $survey->ends_at < $now) {
            return 'به پایان رسیده';
        }
        return 'در حال برگزاری';
    }

    public function show(Survey $survey)
    {
        $user = auth()->user();

        if (!$survey->isAvailable()) {
            return redirect()->route('surveys.index')->with('error', 'مهلت شرکت در این مسابقه تمام شده یا هنوز شروع نشده است.');
        }

        $attemptCount = $survey->getUserAttemptCount($user->id);
        if ($attemptCount >= $survey->max_attempts) {
             return redirect()->route('surveys.index')->with('message', 'شما قبلاً در این آزمون شرکت کرده‌اید.');
        }

        if ($survey->required_club_id && $user->club_id < $survey->required_club_id) {
             return redirect()->route('surveys.index')->with('error', 'سطح کاربری شما برای این آزمون کافی نیست.');
        }

        $survey->load(['questions' => function($q) {
            $q->orderBy('order');
        }]);

        $survey->total_points = $survey->questions->sum('points');

        // تایمر مرورگر قابل اتکا نیست؛ شروع آزمون در نشست سمت سرور نگهداری می‌شود.
        if ($survey->duration_minutes) {
            $sessionKey = "survey_started_at_{$survey->id}";
            if (!session()->has($sessionKey)) {
                session()->put($sessionKey, now()->timestamp);
            }
        }

        return Inertia::render('Surveys/Show', [
            'survey' => $survey
        ]);
    }

    public function result(Survey $survey)
    {
        $user = auth()->user();

        $answers = SurveyAnswer::with('question')
            ->where('survey_id', $survey->id)
            ->where('user_id', $user->id)
            ->get();

        if ($answers->isEmpty()) {
            return redirect()->route('surveys.index')->with('error', 'شما در این آزمون شرکت نکرده‌اید.');
        }

        $totalScore = $answers->sum('score');
        $maxScore = $survey->questions()->sum('points');
        $correctCount = $answers->filter(fn($ans) => $ans->isCorrect())->count();
        $totalQuestions = $answers->count();
        $earnedPoints = session('earned_points', 0); // Retrieved from session flash data from submit

        $detailedAnswers = [];
        if ($survey->isQuiz()) {
            $detailedAnswers = $answers->map(function ($ans) {
                return [
                    'question_id' => $ans->survey_question_id,
                    'question_title' => $ans->question->question,
                    'is_correct' => $ans->isCorrect(),
                    'user_answer' => $ans->answer_text,
                    'feedback' => $ans->feedback,
                    'options' => $ans->question->options,
                ];
            });
        }

        return Inertia::render('Surveys/Result', [
            'survey' => [
                'title' => $survey->title,
                'type' => $survey->type === 'quiz' ? 'مسابقه' : 'نظرسنجی',
            ],
            'result' => [
                'score' => $totalScore,
                'max_score' => $maxScore,
                'correct_count' => $correctCount,
                'total_questions' => $totalQuestions,
                'earned_points' => $earnedPoints,
                'percentage' => $maxScore > 0 ? round(($totalScore / $maxScore) * 100) : 0,
                'details' => $detailedAnswers,
            ]
        ]);
    }

    public function submit(Request $request, Survey $survey)
    {
        if (!$survey->isAvailable()) {
            return redirect()->route('surveys.index')->with('error', 'زمان شرکت در این مسابقه به پایان رسیده است.');
        }

        $validated = $request->validate([
            'answers' => 'required|array',
            'answers.*.question_id' => 'required|integer|distinct|exists:survey_questions,id',
            'answers.*.value' => 'required',
        ]);

        $user = auth()->user();

        if ($survey->duration_minutes) {
            $startedAt = session()->get("survey_started_at_{$survey->id}");
            $expiresAt = $startedAt
                ? now()->setTimestamp((int) $startedAt)->addMinutes($survey->duration_minutes)
                : null;

            if (!$expiresAt || now()->greaterThan($expiresAt)) {
                return redirect()->route('surveys.index')->with('error', 'مهلت زمانی این آزمون به پایان رسیده است.');
            }
        }

        if ($survey->getUserAttemptCount($user->id) >= $survey->max_attempts) {
            return back()->with('error', 'شما قبلاً در این آزمون شرکت کرده‌اید.');
        }

        $questions = $survey->questions()->get()->keyBy('id');
        $submittedQuestionIds = collect($validated['answers'])
            ->pluck('question_id')
            ->map(fn ($id) => (int) $id);

        if ($submittedQuestionIds->contains(fn ($id) => !$questions->has($id))) {
            throw ValidationException::withMessages([
                'answers' => 'همه پاسخ‌ها باید مربوط به سؤال‌های همین نظرسنجی باشند.',
            ]);
        }

        $missingRequired = $questions->where('is_required', true)
            ->pluck('id')
            ->diff($submittedQuestionIds);

        if ($missingRequired->isNotEmpty()) {
            throw ValidationException::withMessages([
                'answers' => 'لطفاً به همه سؤال‌های اجباری پاسخ دهید.',
            ]);
        }

        try {
            DB::beginTransaction();

            $totalScore = 0;
            $maxScore = 0;
            $correctCount = 0;
            $earnedPoints = 0;

            foreach ($validated['answers'] as $ans) {
                $question = $questions->get((int) $ans['question_id']);

                if ($question->isMultipleChoice() && !array_key_exists((int) $ans['value'], $question->options ?? [])) {
                    throw ValidationException::withMessages([
                        'answers' => 'گزینه انتخاب‌شده برای یکی از سؤال‌ها معتبر نیست.',
                    ]);
                }

                $answerData = [
                    'user_id' => $user->id,
                    'survey_id' => $survey->id,
                    'survey_question_id' => $question->id,
                    'answer' => is_array($ans['value']) ? $ans['value'] : (
                        $question->isMultipleChoice()
                            ? ['selected_option' => (int)$ans['value']]
                            : ['text' => $ans['value']]
                    ),
                ];

                $submittedAnswer = SurveyAnswer::submitAnswer($answerData);

                if ($survey->isQuiz()) {
                    $totalScore += $submittedAnswer->score;
                    $maxScore += $question->points;
                    if ($submittedAnswer->isCorrect()) {
                        $correctCount++;
                    }
                }
            }

            if ($survey->isQuiz() && $maxScore > 0) {
                $percentage = ($totalScore / $maxScore) * 100;

                $earnedPoints = $totalScore;

                if ($earnedPoints > 0) {
                    PointTransaction::awardPoints(
                        $user->id,
                        $earnedPoints,
                        null,
                        "امتیاز مسابقه {$survey->title} (نمره: " . round($percentage) . "%)",
                        $survey
                    );
                }
            } else {
                $pointRule = PointRule::where('action_code', 'poll_participation')->first();
                $earnedPoints = $pointRule ? $pointRule->points : 10;

                PointTransaction::awardPoints(
                    $user->id,
                    $earnedPoints,
                    $pointRule?->id,
                    "شرکت در نظرسنجی: {$survey->title}",
                    $survey
                );
            }

            DB::commit();

            session()->forget("survey_started_at_{$survey->id}");

            return redirect()->route('surveys.result', $survey->slug)->with('earned_points', $earnedPoints);

        } catch (ValidationException $e) {
            DB::rollBack();
            throw $e;
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'خطا در ثبت پاسخ‌ها: ' . $e->getMessage());
        }
    }
}
