const childProcess = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {
    PACKAGES,
    extensionVersion,
    packageFileName
} = require('./lib/extension-packages');

const rootDir = path.resolve(__dirname, '..');
const buildDir = path.join(rootDir, 'build-extension');
const manifestPath = path.join(buildDir, 'manifest.json');
const version = extensionVersion();

// Optional "--out <dir>": write the zips (plus SHA256SUMS.txt) into that
// directory instead of the repo root. CI uses it to ship the packages with
// the site under /downloads/extension/.
function resolveOutDir(argv) {
    const index = argv.indexOf('--out');
    if (index === -1) {
        return null;
    }
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) {
        throw new Error('--out needs a directory path');
    }
    return path.resolve(rootDir, value);
}

const outDir = resolveOutDir(process.argv.slice(2));

function assertBuildExists() {
    if (!fs.existsSync(manifestPath)) {
        throw new Error(
            'Missing build-extension/manifest.json. Run npm run build:extension first.'
        );
    }
}

function copyDirectory(source, target) {
    fs.cpSync(source, target, {
        recursive: true,
        force: true
    });
}

function zipDirectory(sourceDir, outputPath) {
    if (fs.existsSync(outputPath)) {
        fs.rmSync(outputPath);
    }

    childProcess.execFileSync('zip', ['-r', outputPath, '.'], {
        cwd: sourceDir,
        stdio: 'inherit'
    });
}

function createPackage(packageConfig) {
    const tempDir = fs.mkdtempSync(
        path.join(os.tmpdir(), `keymoji-extension-${packageConfig.name}-`)
    );
    const packageDir = path.join(tempDir, 'extension');
    const fileName = packageFileName(packageConfig.name, version);
    const outputPath = path.join(outDir || rootDir, fileName);

    copyDirectory(buildDir, packageDir);

    const manifest = JSON.parse(
        fs.readFileSync(path.join(packageDir, 'manifest.json'), 'utf8')
    );
    const nextManifest = packageConfig.transformManifest(manifest);

    fs.writeFileSync(
        path.join(packageDir, 'manifest.json'),
        `${JSON.stringify(nextManifest, null, 4)}\n`
    );

    zipDirectory(packageDir, outputPath);
    fs.rmSync(tempDir, { recursive: true, force: true });

    console.log(`Created ${fileName}`);
    return outputPath;
}

function writeChecksums(files) {
    const lines = files.map(file => {
        const hash = crypto
            .createHash('sha256')
            .update(fs.readFileSync(file))
            .digest('hex');
        return `${hash}  ${path.basename(file)}`;
    });
    const sumsPath = path.join(outDir, 'SHA256SUMS.txt');
    fs.writeFileSync(sumsPath, `${lines.join('\n')}\n`);
    console.log(`Created ${path.relative(rootDir, sumsPath)}`);
}

assertBuildExists();
if (outDir) {
    fs.mkdirSync(outDir, { recursive: true });
}
const created = PACKAGES.map(createPackage);
if (outDir) {
    writeChecksums(created);
}
