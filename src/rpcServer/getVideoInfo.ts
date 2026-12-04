import { execFile, ExecFileException } from 'child_process';
import { ffprobePath } from '../utils/ffmpeg';
import { videoInfoFromProbe } from './videoInfoFromProbe';

export const getVideoInfo = (videoPath: string) => {
  return new Promise<string>((resolve, reject) => {
    execFile(
      ffprobePath,
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        [
          'stream=nb_frames,r_frame_rate,duration',
          'stream_tags=DURATION',
          'format=duration',
        ].join(':'),
        '-of',
        'json',
        videoPath,
      ],
      (error: ExecFileException | null, stdout: string) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(stdout);
      },
    );
  }).then((stdout) => videoInfoFromProbe(JSON.parse(stdout)));
};
