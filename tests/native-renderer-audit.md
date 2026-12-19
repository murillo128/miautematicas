# Android renderer audit — 1.1.0 verification limit

The original 1.0.0 `PhoneWindow.getInsetsController()` startup NPE was reproduced on Android 15 and is separately documented in `native-startup-audit.md`. The 1.1.0 candidate passed that point, but this emulator did not provide a successful visual or interactive Android game test. The browser acceptance results do not replace that missing native UI verification.

## Observed renderer failure

On the Android 15 x86_64 AOSP image, WebView 124.0.6367.219 renderer processes 2548 and 3434 both raised SIGTRAP on `CrRendererMain`. Their PC was `libwebviewchromium.so + 0x17971cc`; both logs give BuildID `68dabd72c6088238cbfc9a5fbfe211f916771df5`. Chromium then terminated the hosting application because its `WebViewClient` did not handle renderer death. The final native recovery change was added after those observations.

The WebView APK was independently extracted from the downloaded official system image's product partition. Its library has the exact logged BuildID. At `0x17971cb` the library contains an explicit `int3`, with the recorded PC immediately after it. The branch reaches this trap when the function at `0x1797350` returns false. That function compares the snapshot header's 32-bit value at offset 8 with Adler32 of its bytes starting at offset 12. The surrounding call sequence and field offsets match V8 `Snapshot::Initialize` and its `CHECK(VerifyChecksum(blob))` in the exact V8 revision selected by Chromium 124.0.6367.219. This identifies a failure during V8 snapshot verification, before this game's JavaScript executes; it is a binary/source correspondence, not a fully symbolicated stack trace.

Both snapshot assets in the system APK pass checksum verification on the host: 32-bit `0x51dbfb01`, 64-bit `0x882b7eae`. A standalone host diagnostic using the exact WebView SIMD checksum instruction bytes also returns the expected 64-bit snapshot checksum. It was **not** executed in the Android emulator. A software-emulation checksum problem is therefore a hypothesis; neither a specific QEMU CPU defect nor corruption of emulator memory was conclusively isolated.

## Independent probe and scope

A separate minimal WebView application reached `onCreate` but suffered an input-dispatch ANR (exit reason 6), alongside repeated system-service ANRs. It did not furnish a second matching renderer stack or a successful page render. This supports an unreliable test environment, without proving that the probe reproduced the same checksum failure. Native interaction, audio playback and the final recovery screen remain unverified in a functioning Android runtime.

`setBlockNetworkLoads(true)` does not match the documented permission exception: Android documents that exception for setting it to **false** without `INTERNET`. No Java SecurityException from that setting appears in the saved crash evidence. Renderer recovery can prevent the unhandled-renderer termination path; it does not repair the installed WebView's snapshot failure.

Evidence files: `android-runtime/renderer-crash-extract.txt`, `android-runtime/renderer-checksum-disassembly.txt`, and `android-runtime/renderer-host-checksums.json`. Large provider binaries and partially recovered minidumps are deliberately excluded from the project.

## Primary source references

- Chromium's exact V8 dependency: https://chromium.googlesource.com/chromium/src/+/refs/tags/124.0.6367.219/DEPS
- Snapshot initialization and verification: https://chromium.googlesource.com/v8/v8/+/1ecf7c4897c3ed68d65ac467cce5da142b495756/src/snapshot/snapshot.cc
- Adler32 implementation selection: https://chromium.googlesource.com/v8/v8/+/1ecf7c4897c3ed68d65ac467cce5da142b495756/src/snapshot/snapshot-utils.cc
- WebSettings permission behavior: https://developer.android.com/reference/android/webkit/WebSettings#setBlockNetworkLoads(boolean)
