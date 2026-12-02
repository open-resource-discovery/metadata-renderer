import { useId, useState } from 'react';
import { useColorMode } from '@docusaurus/theme-common';
import { Select, type SelectItem } from '@open-resource-discovery/ui-components';
import '@open-resource-discovery/ui-components/styles';
import clsx from 'clsx';
import styles from './playgroundSelect.module.css';

type Props = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    items: SelectItem[];
    placeholder?: string;
    id?: string;
    className?: string;
    fullWidth?: boolean;
};

export default function PlaygroundSelect({
    label,
    value,
    onChange,
    items,
    placeholder,
    id,
    className,
    fullWidth,
}: Props) {
    const generatedId = useId();
    const { colorMode } = useColorMode();
    const [open, setOpen] = useState(false);

    return (
        <div
            className={clsx(styles.control, fullWidth && styles.fullWidth, className)}
            data-playground-select-open={open || undefined}
        >
            <Select.Root
                value={value || null}
                items={items}
                open={open}
                onOpenChange={setOpen}
                modal={false}
                onValueChange={(next) => {
                    if (typeof next === 'string') onChange(next);
                }}
            >
                <Select.Trigger id={id ?? generatedId} className={styles.trigger} aria-label={label}>
                    <Select.Value className={styles.value} placeholder={placeholder} />
                    <Select.Icon className={styles.icon} />
                </Select.Trigger>
                <Select.Portal
                    container={typeof document === 'undefined' ? null : document.body}
                    className={clsx('ord-ui', colorMode === 'dark' && 'dark', styles.portal)}
                >
                    <Select.Positioner
                        className={styles.positioner}
                        positionMethod="fixed"
                        alignItemWithTrigger={false}
                        collisionPadding={8}
                    >
                        <Select.Popup className={styles.popup}>
                            {items.map((item) => (
                                <Select.Item
                                    key={item.value}
                                    value={item.value}
                                    disabled={item.disabled}
                                    className={styles.item}
                                >
                                    <Select.ItemIndicator className={styles.indicator} />
                                    <Select.ItemText>{item.label}</Select.ItemText>
                                </Select.Item>
                            ))}
                        </Select.Popup>
                    </Select.Positioner>
                </Select.Portal>
            </Select.Root>
        </div>
    );
}
