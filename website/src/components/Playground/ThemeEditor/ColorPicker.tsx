import { useEffect, useId, useRef, useState, type JSX, type PointerEvent } from 'react';
import styles from './themeEditor.module.css';
import pickerStyles from './colorPicker.module.css';

type HSV = { hue: number; saturation: number; brightness: number };

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function hexToHsv(hex: string): HSV {
    const [red, green, blue] = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;
    let hue = 0;
    if (delta !== 0) {
        if (max === red) hue = ((green - blue) / delta) % 6;
        else if (max === green) hue = (blue - red) / delta + 2;
        else hue = (red - green) / delta + 4;
        hue = (hue * 60 + 360) % 360;
    }
    return { hue, saturation: max === 0 ? 0 : (delta / max) * 100, brightness: max * 100 };
}

function hsvToHex({ hue, saturation, brightness }: HSV): string {
    const value = brightness / 100;
    const chroma = value * (saturation / 100);
    const segment = (hue % 360) / 60;
    const secondary = chroma * (1 - Math.abs((segment % 2) - 1));
    const channels = [
        [chroma, secondary, 0],
        [secondary, chroma, 0],
        [0, chroma, secondary],
        [0, secondary, chroma],
        [secondary, 0, chroma],
        [chroma, 0, secondary],
    ][Math.floor(segment)];
    return `#${channels
        .map((channel) =>
            Math.round((channel + value - chroma) * 255)
                .toString(16)
                .padStart(2, '0'),
        )
        .join('')}`;
}

type Props = {
    label: string;
    value: string;
    fallback?: string;
    inherited?: boolean;
    onChange: (value: string) => void;
    onClear?: () => void;
};

export default function ColorPicker({ label, value, fallback = '', inherited, onChange, onClear }: Props): JSX.Element {
    const inputId = useId();
    const pickerId = useId();
    const triggerRef = useRef<HTMLButtonElement>(null);
    const activePointer = useRef<number | null>(null);
    const displayValue = value || fallback;
    const color = HEX_COLOR.test(displayValue) ? displayValue.toLowerCase() : '#000000';
    const [hsv, setHsv] = useState(() => hexToHsv(color));
    const [draft, setDraft] = useState(value);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        // Preserve hue for gray colors and saturation for black while dragging.
        setHsv((previous) => (hsvToHex(previous) === color ? previous : hexToHsv(color)));
    }, [color]);

    useEffect(() => {
        setDraft(value);
    }, [value]);

    const updateColor = (next: HSV) => {
        setHsv(next);
        const hex = hsvToHex(next);
        setDraft(hex);
        onChange(hex);
    };

    const updateFromPointer = (event: PointerEvent<HTMLDivElement>) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        updateColor({
            ...hsv,
            saturation: Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100)),
            brightness: Math.max(0, Math.min(100, (1 - (event.clientY - bounds.top) / bounds.height) * 100)),
        });
    };

    const hueColor = hsvToHex({ hue: hsv.hue, saturation: 100, brightness: 100 });
    const saturationStart = hsvToHex({ ...hsv, saturation: 0 });
    const saturationEnd = hsvToHex({ ...hsv, saturation: 100 });
    const brightnessEnd = hsvToHex({ ...hsv, brightness: 100 });

    return (
        <div
            className={`${styles.control} ${pickerStyles.field}`}
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    event.preventDefault();
                    event.stopPropagation();
                    setOpen(false);
                    triggerRef.current?.focus({ preventScroll: true });
                }
            }}
        >
            <label htmlFor={inputId} className={`${styles.label}${inherited ? ` ${styles.labelInherited}` : ''}`}>
                {label}
            </label>
            <div className={styles.colorRow}>
                <button
                    ref={triggerRef}
                    type="button"
                    className={pickerStyles.swatch}
                    style={{ backgroundColor: color }}
                    aria-label={`Choose ${label.toLowerCase()} color`}
                    aria-expanded={open}
                    aria-controls={pickerId}
                    onClick={() => setOpen((previous) => !previous)}
                />
                <input
                    id={inputId}
                    type="text"
                    value={draft}
                    placeholder={fallback || '#000000'}
                    onChange={(event) => {
                        const next = event.target.value;
                        setDraft(next);
                        if (HEX_COLOR.test(next)) onChange(next);
                        else if (next === '') onClear?.();
                    }}
                    onBlur={() => setDraft(value)}
                    className={styles.hexInput}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="off"
                />
                {onClear && value && (
                    <button
                        type="button"
                        onClick={onClear}
                        className={styles.clearBtn}
                        aria-label={`Clear ${label} override`}
                    >
                        ✕
                    </button>
                )}
            </div>
            {open && (
                <div id={pickerId} className={pickerStyles.picker} role="group" aria-label={`${label} color picker`}>
                    <div
                        className={pickerStyles.colorPlane}
                        style={{ backgroundColor: hueColor }}
                        aria-hidden="true"
                        onPointerDown={(event) => {
                            if (!event.isPrimary || event.button !== 0) return;
                            event.preventDefault();
                            event.currentTarget.setPointerCapture(event.pointerId);
                            activePointer.current = event.pointerId;
                            updateFromPointer(event);
                        }}
                        onPointerMove={(event) => {
                            if (activePointer.current === event.pointerId) updateFromPointer(event);
                        }}
                        onPointerUp={(event) => {
                            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                                event.currentTarget.releasePointerCapture(event.pointerId);
                            }
                        }}
                        onLostPointerCapture={() => {
                            activePointer.current = null;
                        }}
                    >
                        <span
                            className={pickerStyles.marker}
                            style={{ left: `${hsv.saturation}%`, top: `${100 - hsv.brightness}%` }}
                        />
                    </div>
                    {[
                        {
                            key: 'hue' as const,
                            label: 'Hue',
                            max: 360,
                            gradient: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
                        },
                        {
                            key: 'saturation' as const,
                            label: 'Saturation',
                            max: 100,
                            gradient: `linear-gradient(to right, ${saturationStart}, ${saturationEnd})`,
                        },
                        {
                            key: 'brightness' as const,
                            label: 'Brightness',
                            max: 100,
                            gradient: `linear-gradient(to right, #000, ${brightnessEnd})`,
                        },
                    ].map((slider) => (
                        <label key={slider.key} className={pickerStyles.sliderControl}>
                            <span className={pickerStyles.sliderLabel}>
                                <span>{slider.label}</span>
                                <span>
                                    {Math.round(hsv[slider.key])}
                                    {slider.key === 'hue' ? '°' : '%'}
                                </span>
                            </span>
                            <input
                                type="range"
                                min={0}
                                max={slider.max}
                                value={hsv[slider.key]}
                                onChange={(event) => updateColor({ ...hsv, [slider.key]: Number(event.target.value) })}
                                className={pickerStyles.slider}
                                style={{ backgroundImage: slider.gradient }}
                            />
                        </label>
                    ))}
                    <button
                        type="button"
                        className={styles.btn}
                        onClick={() => {
                            setOpen(false);
                            triggerRef.current?.focus({ preventScroll: true });
                        }}
                    >
                        Done
                    </button>
                </div>
            )}
        </div>
    );
}
