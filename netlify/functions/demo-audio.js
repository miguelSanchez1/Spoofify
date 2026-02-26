const DEMO_AUDIO_URL =
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

export const handler = async () => {
  return {
    statusCode: 302,
    headers: {
      Location: DEMO_AUDIO_URL,
      "Content-Disposition": "attachment; filename=demo-track.mp3",
    },
    body: "",
  };
};
