import clsx from 'clsx';
import type { NoteName } from '../lib/music';

const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;

const blackKeys = [
    ['C#', 3 / 28],
    ['D#', 7 / 28],
    ['F#', 15 / 28],
    ['G#', 19 / 28],
    ['A#', 23 / 28],
] as const;

const Piano = ({
    selected,
    onClick,
}: {
    selected?: NoteName;
    onClick: (noteName: NoteName) => void;
}) => (
    <div className='relative h-full w-full select-none'>
        <div className='flex h-full overflow-hidden rounded-b-lg border border-base-300'>
            {whiteKeys.map(noteName => (
                <button
                    aria-label={noteName}
                    className={clsx(
                        'h-full flex-1 border-base-300 border-r transition last:border-r-0',
                        selected === noteName
                            ? 'bg-primary'
                            : 'bg-white hover:bg-base-200',
                    )}
                    key={noteName}
                    onClick={() => onClick(noteName)}
                    type='button'
                />
            ))}
        </div>
        {blackKeys.map(([noteName, left]) => (
            <button
                aria-label={noteName}
                className={clsx(
                    'absolute top-0 h-7/12 w-1/14 rounded-b-md transition',
                    selected === noteName
                        ? 'bg-primary'
                        : 'bg-neutral-800 hover:bg-neutral-600',
                )}
                key={noteName}
                onClick={() => onClick(noteName)}
                style={{ left: `${left * 100}%` }}
                type='button'
            />
        ))}
    </div>
);

export default Piano;
