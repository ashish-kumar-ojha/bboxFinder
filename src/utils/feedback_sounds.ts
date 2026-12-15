export const onSuccessSound = () => {
  const audio = new Audio(import.meta.env.BASE_URL + 'success_feedback.wav') // put sound in public folder
  void audio.play().catch(() => undefined)
}

// export const onErrorSound = () => {
//     const audio = new Audio("/error.mp3"); // put sound in public folder
//     void audio.play().catch(() => undefined);
// };

// export const onWarningSound = () => {
//     const audio = new Audio("/warning.mp3"); // put sound in public folder
//     void audio.play().catch(() => undefined);
// };
