import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const PROJECT_ROOT = path.dirname(fileURLToPath(import.meta.url));
const PRIVATE_KEY_PATH = process.env.LICENSE_PRIVATE_KEY_PATH
    || path.join(PROJECT_ROOT, 'license-keys', 'license-signing-private.pem');

function base64UrlEncode(str) {
    return Buffer.from(str)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}

function generateJWT(payload, privateKey) {
    const header = { alg: 'RS256', typ: 'JWT' };
    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));

    const signatureTarget = `${encodedHeader}.${encodedPayload}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signatureTarget);
    const signature = signer.sign(privateKey, 'base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    return `${signatureTarget}.${signature}`;
}

function generateSigningKey() {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
        publicKeyEncoding: { type: 'spki', format: 'pem' },
    });
    fs.mkdirSync(path.dirname(PRIVATE_KEY_PATH), { recursive: true });
    fs.writeFileSync(PRIVATE_KEY_PATH, privateKey, { encoding: 'utf8', mode: 0o600, flag: 'wx' });

    console.log('\nA new RSA signing key was created.');
    console.log(`Private key: ${PRIVATE_KEY_PATH}`);
    console.log('Never commit this file or copy it to a customer/production application server.');
    console.log('\nReplace the public key in app/Services/LicenseService.php with:\n');
    console.log(publicKey);
    console.log('Deploy the updated application, then issue new licenses with this private key.');
    console.log('This is key rotation: licenses signed by the previous key will no longer verify.');
}

const pipedAnswers = process.stdin.isTTY ? null : fs.readFileSync(0, 'utf8').split(/\r?\n/);
const rl = pipedAnswers ? null : readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const questions = [
    { key: 'client_name', text: 'Enter Client/Company Name: ' },
    { key: 'machine_id', text: 'Enter Machine ID (as seen in admin panel): ' },
    { key: 'months', text: 'Enter Expiry in Months (e.g., 12): ', default: '12' },
];

const availableModules = [
    'enable_clubs', 'enable_lucky_wheel', 'enable_products',
    'enable_rewards', 'enable_wallet', 'enable_referrals',
    'enable_surveys', 'enable_tickets', 'enable_reports',
    'enable_live_chat', 'enable_live_chat_departments'
];

async function askQuestion(query) {
    if (pipedAnswers) {
        process.stdout.write(query);
        return pipedAnswers.shift() ?? '';
    }

    return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
    if (process.argv.some(arg => arg === '--help' || arg === '-h')) {
        console.log(`
CLUBINEX OFFLINE LICENSE GENERATOR
==================================

ISSUE A LICENSE
  Type "node license-generator.js"
    Starts the interactive license generator.
   and then Enter the client name,
   and Copy the Machine ID that shown in the admin panel,
   and Entera license duration from 1 to 120 months.
   Then choose which modules to enable:
      1 = enabled (default)
      0 = disabled

GENERATE A SIGNING KEY
  node license-generator.js --generate-key
    Creates a new 2048-bit RSA key pair. The command refuses to overwrite an
    existing private key. After key generation:
      1. Keep the private key in a secure location.
      2. Replace the public key in app/Services/LicenseService.php.
      3. Deploy the updated application.
      4. Reissue licenses. Licenses signed with the previous key will no longer
         be valid.

PRIVATE KEY
  Default:
    ${PRIVATE_KEY_PATH}

  To use a different path in PowerShell:
    $env:LICENSE_PRIVATE_KEY_PATH = "D:\\path\\to\\license-signing-private.pem"
    node license-generator.js

SECURITY
  Never commit the private key or copy it to a production server or customer
  installation. The production application only needs the matching public key.

HELP
  node license-generator.js --help
  node license-generator.js -h
`);
        rl?.close();
        return;
    }

    if (process.argv.includes('--generate-key')) {
        if (fs.existsSync(PRIVATE_KEY_PATH)) {
            console.error(`Refusing to overwrite existing key: ${PRIVATE_KEY_PATH}`);
            process.exitCode = 1;
            return;
        }
        try {
            generateSigningKey();
        } catch (error) {
            console.error(`Could not create the signing key: ${error.message}`);
            process.exitCode = 1;
        }
        return;
    }

    if (!pipedAnswers) {
        console.log('\n1. Generate a license');
        console.log('2. Generate a new signing key (invalidates all licenses signed by the old key)');
        const action = (await askQuestion('Choose an action (1/2): ')).trim();
        if (action === '2') {
            if (fs.existsSync(PRIVATE_KEY_PATH)) {
                console.error(`Refusing to overwrite existing key: ${PRIVATE_KEY_PATH}`);
                console.error('Back it up securely or set LICENSE_PRIVATE_KEY_PATH to a new file path.');
                rl?.close();
                process.exitCode = 1;
                return;
            }
            try {
                generateSigningKey();
            } catch (error) {
                console.error(`Could not create the signing key: ${error.message}`);
                process.exitCode = 1;
            } finally {
                rl?.close();
            }
            return;
        }
        if (action && action !== '1') {
            console.error('Choose 1 or 2.');
            rl?.close();
            process.exitCode = 1;
            return;
        }
    }

    let privateKey;
    try {
        privateKey = crypto.createPrivateKey(fs.readFileSync(PRIVATE_KEY_PATH, 'utf8'));
        if (privateKey.asymmetricKeyType !== 'rsa') {
            throw new Error('The signing key must be an RSA private key.');
        }
    } catch (error) {
        console.error(`Cannot load a valid offline RSA signing key from ${PRIVATE_KEY_PATH}: ${error.message}`);
        rl?.close();
        process.exitCode = 1;
        return;
    }

    console.log('\n================================');
    console.log('   CLUBINEX LICENSE GENERATOR   ');
    console.log('================================\n');

    const answers = {};
    for (const q of questions) {
        let res = await askQuestion(q.text);
        if (!res && q.default) res = q.default;
        answers[q.key] = res;
    }
    answers.client_name = (answers.client_name || '').trim();
    answers.machine_id = (answers.machine_id || '').trim();
    const months = Number(answers.months);
    if (!answers.client_name || !answers.machine_id || !Number.isInteger(months) || months < 1 || months > 120) {
        console.error('Client name, machine ID, and an expiry from 1 to 120 months are required.');
        rl?.close();
        process.exitCode = 1;
        return;
    }

    console.log('\n--- MODULE CONFIGURATION ---');
    console.log('Enter 1 to enable, or 0 to disable each module (Default: 1)');
    const modules = {};
    for (const mod of availableModules) {
        const res = (await askQuestion(`${mod} (1/0): `)).trim();
        if (res && res !== '0' && res !== '1') {
            console.error('Module access must be 1 (enabled) or 0 (disabled).');
            rl?.close();
            process.exitCode = 1;
            return;
        }
        modules[mod] = res !== '0';
    }

    const now = new Date();
    const issuedAt = Math.floor(now.getTime() / 1000);
    now.setMonth(now.getMonth() + months);

    const payload = {
        client_name: answers.client_name,
        machine_id: answers.machine_id,
        exp: Math.floor(now.getTime() / 1000),
        iat: issuedAt,
        iss: "Clubinex_License_Server",
        modules: modules
    };

    const token = generateJWT(payload, privateKey);

    console.log('\n================================');
    console.log('LICENSE GENERATED SUCCESSFULLY:');
    console.log('================================\n');
    console.log(token);
    console.log('\n================================\n');

    rl?.close();
}

main();
