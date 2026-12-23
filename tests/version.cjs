// Name reports after the target version even if a stale build fails a check.
const fs = require('node:fs');
const path = require('node:path');
const manifest = fs.readFileSync(path.resolve(__dirname, '../android/AndroidManifest.xml'), 'utf8');
const version = manifest.match(/android:versionName="(\d+\.\d+\.\d+)"/);
if (!version) throw new Error('Expected an Android versionName in the form x.y.z');
module.exports = version[1];
