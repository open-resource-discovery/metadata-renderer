import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useColorMode } from '@docusaurus/theme-common';
import { IconButton, type CopyState } from '@open-resource-discovery/ui-components';
import '@open-resource-discovery/ui-components/styles';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import type { FileFormats } from '@site/src/components/Playground/example';
import PlaygroundSelect from '../PlaygroundSelect';
import styles from './paneHeader.module.css';

type Props = {
    title: string;
    controlsId: string;
    expanded: boolean;
    onToggle: () => void;
    children?: ReactNode;
    headerRef?: RefObject<HTMLDivElement | null>;
};

export default function PaneHeader({ title, controlsId, expanded, onToggle, children, headerRef }: Props) {
    const { colorMode } = useColorMode();
    return (
        <div ref={headerRef} className={`ord-ui ${colorMode === 'dark' ? 'dark ' : ''}${styles.header}`}>
            <h2 className={styles.title}>{title}</h2>
            <button
                type="button"
                className={styles.collapseButton}
                aria-expanded={expanded}
                aria-controls={controlsId}
                onClick={onToggle}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                {title}
            </button>
            {children && (
                <div className={styles.actions} data-expanded={expanded}>
                    {children}
                </div>
            )}
        </div>
    );
}

type EditorActionsProps = {
    fileFormat: FileFormats;
    onFileFormatChange: (format: FileFormats) => void;
    isEmpty: boolean;
    onCopy: () => Promise<void>;
    onClear: () => void;
};

export function EditorActions({ fileFormat, onFileFormatChange, isEmpty, onCopy, onClear }: EditorActionsProps) {
    const [copyState, setCopyState] = useState<CopyState>('idle');
    const formatSelectId = useId();
    const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (copyTimeout.current !== null) clearTimeout(copyTimeout.current);
        };
    }, []);

    async function handleCopy() {
        try {
            await onCopy();
            setCopyState('copied');
        } catch {
            setCopyState('error');
        }
        if (copyTimeout.current !== null) clearTimeout(copyTimeout.current);
        copyTimeout.current = setTimeout(() => setCopyState('idle'), 2000);
    }

    return (
        <>
            <div className={styles.iconActions}>
                <IconButton
                    className={styles.iconButton}
                    icon={copyState === 'error' ? <X aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    activeIcon={<Check aria-hidden="true" />}
                    active={copyState === 'copied'}
                    label="Copy document"
                    title={
                        copyState === 'copied' ? 'Copied!' : copyState === 'error' ? 'Could not copy' : 'Copy document'
                    }
                    onClick={handleCopy}
                    disabled={isEmpty}
                >
                    <span className={styles.status} role="status" aria-live="polite">
                        {copyState === 'copied'
                            ? 'Document copied'
                            : copyState === 'error'
                              ? 'Could not copy document'
                              : ''}
                    </span>
                </IconButton>
                <IconButton
                    className={styles.iconButton}
                    icon={<RotateCcw aria-hidden="true" />}
                    label="Clear document"
                    title="Clear document"
                    onClick={onClear}
                    disabled={isEmpty}
                />
            </div>
            <div className={styles.formatLabel}>
                <label htmlFor={formatSelectId}>Syntax Highlight</label>
                <div className={styles.selectControl}>
                    <PlaygroundSelect
                        id={formatSelectId}
                        label="Syntax highlighting format"
                        value={fileFormat}
                        onChange={(value) => onFileFormatChange(value as FileFormats)}
                        items={[
                            { value: 'json', label: 'JSON' },
                            { value: 'yaml', label: 'YAML' },
                        ]}
                        fullWidth
                    />
                </div>
            </div>
        </>
    );
}
