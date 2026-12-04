import { expect, test } from '@jest/globals';
import { videoInfoFromProbe } from './videoInfoFromProbe';

test('videoInfoFromProbe uses nb_frames when the probe includes it', () => {
  // Arrange
  const probe = {
    streams: [
      {
        nb_frames: '1800',
        r_frame_rate: '30/1',
        tags: { DURATION: '00:00:01.000000000' },
      },
    ],
    format: { duration: '1.000000' },
  };

  // Act
  const videoInfo = videoInfoFromProbe(probe);

  // Assert
  expect(videoInfo).toEqual({ frameCount: 1800, fps: 30 });
});

test('videoInfoFromProbe rounds the video DURATION tag when nb_frames is absent', () => {
  // Arrange
  const probe = {
    streams: [
      {
        r_frame_rate: '30000/1001',
        tags: { DURATION: '00:00:33.400000000' },
      },
    ],
    format: { duration: '2.021000' },
  };

  // Act
  const videoInfo = videoInfoFromProbe(probe);

  // Assert
  expect(videoInfo).toEqual({ frameCount: 1001, fps: 30000 / 1001 });
});

test('videoInfoFromProbe ignores a non-numeric nb_frames', () => {
  // Arrange
  const probe = {
    streams: [
      {
        nb_frames: 'N/A',
        r_frame_rate: '30/1',
        tags: { DURATION: '00:00:01.000000000' },
      },
    ],
  };

  // Act
  const videoInfo = videoInfoFromProbe(probe);

  // Assert
  expect(videoInfo).toEqual({ frameCount: 30, fps: 30 });
});

test('videoInfoFromProbe rounds the stream duration when the DURATION tag is absent', () => {
  // Arrange
  const probe = {
    streams: [
      {
        r_frame_rate: '30/1',
        duration: '33.366000',
      },
    ],
    format: { duration: '120.000000' },
  };

  // Act
  const videoInfo = videoInfoFromProbe(probe);

  // Assert
  expect(videoInfo).toEqual({ frameCount: 1001, fps: 30 });
});

test('videoInfoFromProbe rounds the container duration when the stream duration is absent', () => {
  // Arrange
  const probe = {
    streams: [{ r_frame_rate: '30/1' }],
    format: { duration: '1.000000' },
  };

  // Act
  const videoInfo = videoInfoFromProbe(probe);

  // Assert
  expect(videoInfo).toEqual({ frameCount: 30, fps: 30 });
});

test('videoInfoFromProbe throws when the frame count is unavailable', () => {
  // Arrange
  const probe = {
    streams: [{ r_frame_rate: '30/1' }],
  };

  // Act & Assert
  expect(() => videoInfoFromProbe(probe)).toThrow(
    'Failed to determine the frame count.',
  );
});
