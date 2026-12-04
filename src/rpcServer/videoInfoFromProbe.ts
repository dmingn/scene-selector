type ProbeStream = {
  nb_frames?: string;
  r_frame_rate?: string;
  duration?: string;
  tags?: {
    DURATION?: string;
  };
};

type ProbeData = {
  streams?: ProbeStream[];
  format?: {
    duration?: string;
  };
};

const parseFrameRate = (fraction: string | undefined): number | null => {
  if (fraction === undefined) {
    return null;
  }

  const parts = fraction.split('/');

  if (parts.length !== 2) {
    return null;
  }

  const numerator = Number(parts[0]);
  const denominator = Number(parts[1]);

  if (
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator) ||
    denominator === 0
  ) {
    return null;
  }

  const frameRate = numerator / denominator;

  return frameRate > 0 ? frameRate : null;
};

const parseFrameCount = (nbFrames: string | undefined): number | null => {
  if (nbFrames === undefined || !/^\d+$/.test(nbFrames)) {
    return null;
  }

  const frameCount = Number(nbFrames);

  return frameCount > 0 ? frameCount : null;
};

const parseDurationTag = (value: string | undefined): number | null => {
  if (value === undefined) {
    return null;
  }

  const match = /^(\d+):([0-5]\d):([0-5]\d(?:\.\d+)?)$/.exec(value);

  if (match === null) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const duration = hours * 3600 + minutes * 60 + seconds;

  return duration > 0 ? duration : null;
};

const parseDurationSeconds = (value: string | undefined): number | null => {
  if (value === undefined) {
    return null;
  }

  const duration = Number(value);

  return Number.isFinite(duration) && duration > 0 ? duration : null;
};

const frameCountFromDuration = (
  durationSeconds: number,
  fps: number,
): number | null => {
  const frameCount = Math.round(durationSeconds * fps);

  return frameCount > 0 ? frameCount : null;
};

// The container duration follows the longest stream. A longer audio track would
// overstate the video frame count, so the video stream comes first.
const videoDurationSeconds = (data: ProbeData): number | null => {
  const stream = data.streams?.[0];

  return (
    parseDurationTag(stream?.tags?.DURATION) ??
    parseDurationSeconds(stream?.duration) ??
    parseDurationSeconds(data.format?.duration)
  );
};

export const videoInfoFromProbe = (
  data: ProbeData,
): { frameCount: number; fps: number | null } => {
  const stream = data.streams?.[0];
  const fps = parseFrameRate(stream?.r_frame_rate);
  const storedFrameCount = parseFrameCount(stream?.nb_frames);

  if (storedFrameCount !== null) {
    return { frameCount: storedFrameCount, fps };
  }

  const duration = videoDurationSeconds(data);
  const frameCount =
    fps === null || duration === null
      ? null
      : frameCountFromDuration(duration, fps);

  if (frameCount === null) {
    throw new Error('Failed to determine the frame count.');
  }

  return { frameCount, fps };
};
