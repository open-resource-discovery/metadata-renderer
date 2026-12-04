import type * as monaco from 'monaco-editor';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Editor } from '@monaco-editor/react';
import { useColorMode } from '@docusaurus/theme-common';
import type { MetaType } from '@open-resource-discovery/metadata-renderer';
import {
    fileExamples,
    type ExampleId,
    type FileExample,
    type FileFormats,
} from '@site/src/components/Playground/example';
import style from './editorComponent.module.css';

export type MetaTypeChoice = MetaType | 'auto' | '';

export interface EditorHandle {
    copy: () => Promise<void>;
    clear: () => void;
}

type Props = {
    selectedExample?: FileExample;
    onExampleSelect: (id: ExampleId) => void;
    fileFormat: FileFormats;
    onFileFormatChange: (f: FileFormats) => void;
    isEmpty: boolean;
    onIsEmptyChange: (isEmpty: boolean) => void;
    onChange: (value: string) => void;
};

const EditorComponent = forwardRef<EditorHandle, Props>(function EditorComponent(
    { selectedExample, onExampleSelect, fileFormat, onFileFormatChange, isEmpty, onIsEmptyChange, onChange },
    ref,
) {
    const { colorMode } = useColorMode();
    const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
    const editorReadyRef = useRef(false);
    const latestValueRef = useRef('');
    const appliedExampleIdRef = useRef<ExampleId | undefined>(undefined);
    const changeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [isEditorReady, setIsEditorReady] = useState(false);

    const cancelPendingChange = useCallback(() => {
        if (changeTimeoutRef.current !== null) {
            clearTimeout(changeTimeoutRef.current);
            changeTimeoutRef.current = null;
        }
    }, []);

    const loadExample = useCallback(
        (example: FileExample) => {
            if (!editorRef.current) return;

            cancelPendingChange();
            latestValueRef.current = example.content;
            onFileFormatChange(example.extension);
            editorRef.current.setValue(example.content);
            // setValue also emits a model change; examples bypass the typing debounce.
            cancelPendingChange();
            onIsEmptyChange(false);
            onChange(example.content);
        },
        [cancelPendingChange, onFileFormatChange, onIsEmptyChange, onChange],
    );

    useEffect(() => {
        if (!isEditorReady) return;
        const nextExampleId = selectedExample?.id;
        if (nextExampleId === appliedExampleIdRef.current) return;
        appliedExampleIdRef.current = nextExampleId;
        if (selectedExample) loadExample(selectedExample);
    }, [isEditorReady, selectedExample, loadExample]);

    useEffect(() => cancelPendingChange, [cancelPendingChange]);

    useImperativeHandle(ref, () => ({
        copy: async () => {
            const value = editorRef.current?.getValue() ?? latestValueRef.current;
            await navigator.clipboard.writeText(value);
        },
        clear: () => {
            // Do not reload the current URL example while the parent's URL update is pending.
            appliedExampleIdRef.current = selectedExample?.id;
            cancelPendingChange();
            latestValueRef.current = '';
            editorRef.current?.setValue('');
            cancelPendingChange();
            onIsEmptyChange(true);
            onChange('');
        },
    }));

    function handleEditorDidMount(editor: monaco.editor.IStandaloneCodeEditor) {
        editorRef.current = editor;
        editorReadyRef.current = true;
        setIsEditorReady(true);
    }

    function handleEditorChange(value: string | undefined) {
        // Monaco's initial empty model must not remove a deep link before its example loads.
        if (
            !editorReadyRef.current ||
            (!value && selectedExample && appliedExampleIdRef.current !== selectedExample.id)
        ) {
            return;
        }
        latestValueRef.current = value ?? '';
        onIsEmptyChange(!value);

        cancelPendingChange();
        changeTimeoutRef.current = setTimeout(() => {
            changeTimeoutRef.current = null;
            onChange(value ?? '');
        }, 500);
    }

    const loadingIndicator = (
        <div className={style.editorLoading} role="status">
            <span className={style.spinner} aria-hidden="true" />
            <span>Loading editor…</span>
        </div>
    );

    return (
        <div className={style.container}>
            <div className={style.editorWrapper} data-empty={isEmpty} aria-busy={!isEditorReady}>
                <Editor
                    height="100%"
                    language={fileFormat}
                    theme={colorMode === 'dark' ? 'vs-dark' : 'light'}
                    loading={loadingIndicator}
                    onMount={handleEditorDidMount}
                    onChange={handleEditorChange}
                    options={{
                        automaticLayout: true,
                        lineNumbers: 'on',
                        lineNumbersMinChars: 3,
                        ariaLabel: 'Metadata document editor',
                        minimap: {
                            enabled: false,
                        },
                        hover: {
                            delay: 500,
                            sticky: false,
                        },
                        tabSize: 2,
                        scrollBeyondLastLine: false,
                        scrollbar: {
                            vertical: 'auto',
                            horizontal: 'auto',
                            verticalScrollbarSize: 10,
                            horizontalScrollbarSize: 10,
                            alwaysConsumeMouseWheel: false,
                        },
                        padding: {
                            top: 10,
                            bottom: 10,
                        },
                    }}
                />
                {isEmpty && isEditorReady ? (
                    <div className={style.emptyStateOverlay}>
                        <div className={style['empty-state']}>
                            <h3>Paste your document here</h3>
                            <span className={style.label}>or choose an example below</span>
                            <div className={style.examples}>
                                {fileExamples.map((example) => (
                                    <button
                                        type="button"
                                        className={style['example-button']}
                                        key={example.id}
                                        onClick={() => onExampleSelect(example.id)}
                                    >
                                        {colorMode === 'dark' ? example.image.dark : example.image.light}
                                        {example.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
});

export default EditorComponent;
