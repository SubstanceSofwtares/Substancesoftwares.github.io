Focus uses BlackScreen’s focus_circle_progress_bar.riv from the app build at 5dffc80. Its FocusRingSM state machine is bound to the FocusRingVM properties progress, phase, isDragging and sessionCompleted.

The browser runtime is @rive-app/canvas 2.61.0 (MIT, see LICENSE). rive.wasm is unmodified. rive.js is the npm distribution formatted with terser --comments some. Both files are served locally. The initial animation loads near the last chapter, with CSS shapes as the fallback for reduced motion and unavailable WebAssembly.
