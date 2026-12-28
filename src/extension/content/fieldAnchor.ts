export interface BoxRect {
    top: number;
    left: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
}

export interface AnchorStyleInfo {
    direction: 'ltr' | 'rtl';
    paddingRight: number;
    paddingLeft: number;
    borderRightWidth: number;
    borderLeftWidth: number;
    isPasswordType: boolean;
}

export interface IconCoordinates {
    visible: boolean;
    top: number;
    left: number;
    dockedOutside: boolean;
}

export const ICON_BUTTON_SIZE_PX = 30;
export const NATIVE_REVEAL_CLEARANCE_PX = 34;
export const ADORNMENT_GAP_PX = 6;
export const MIN_INNER_USABLE_WIDTH_PX = 120;
export const MIN_INPUT_WIDTH_PX = 60;
export const MIN_INPUT_HEIGHT_PX = 20;

/**
 * Computes non-colliding viewport-fixed coordinates for the in-field Keymoji
 * trigger icon, avoiding browser-native password reveal ("eye") controls and
 * site- or manager-injected adornment buttons inside the field's trailing edge.
 */
export function computeIconCoordinates(
    inputRect: BoxRect,
    style: AnchorStyleInfo,
    trailingAdornments: readonly BoxRect[],
    viewport: { width: number; height: number }
): IconCoordinates {
    if (
        inputRect.width < MIN_INPUT_WIDTH_PX ||
        inputRect.height < MIN_INPUT_HEIGHT_PX ||
        inputRect.bottom <= 0 ||
        inputRect.top >= viewport.height ||
        inputRect.right <= 0 ||
        inputRect.left >= viewport.width
    ) {
        return { visible: false, top: 0, left: 0, dockedOutside: false };
    }

    const isRtl = style.direction === 'rtl';
    const baseEdgePadding = isRtl
        ? Math.max(style.borderLeftWidth + 6, style.paddingLeft > 28 ? 6 : 6)
        : Math.max(style.borderRightWidth + 6, style.paddingRight > 28 ? 6 : 6);

    // Always reserve clearance for native Chromium/Edge/Firefox/Safari reveal eye icon
    let clearance = style.isPasswordType
        ? Math.max(baseEdgePadding, NATIVE_REVEAL_CLEARANCE_PX)
        : baseEdgePadding;

    // Inspect any sibling/wrapper buttons that sit inside the trailing half of the field
    const midpointX = inputRect.left + inputRect.width / 2;
    for (const box of trailingAdornments) {
        if (box.width <= 0 || box.height <= 0) continue;
        const verticallyOverlaps =
            box.bottom > inputRect.top && box.top < inputRect.bottom;
        if (!verticallyOverlaps) continue;

        if (!isRtl && box.left >= midpointX && box.left < inputRect.right) {
            const occupiedFromRight = inputRect.right - box.left + ADORNMENT_GAP_PX;
            clearance = Math.max(clearance, occupiedFromRight);
        } else if (isRtl && box.right <= midpointX && box.right > inputRect.left) {
            const occupiedFromLeft = box.right - inputRect.left + ADORNMENT_GAP_PX;
            clearance = Math.max(clearance, occupiedFromLeft);
        }
    }

    const usableInnerWidth = inputRect.width - clearance - ICON_BUTTON_SIZE_PX - 8;

    if (usableInnerWidth < MIN_INNER_USABLE_WIDTH_PX) {
        // Too narrow to place safely inside without overlapping text or reveal button:
        // dock neatly outside the top-trailing corner.
        const rawTop = inputRect.top - ICON_BUTTON_SIZE_PX - 4;
        const top =
            rawTop >= 4
                ? rawTop
                : Math.min(viewport.height - ICON_BUTTON_SIZE_PX - 4, inputRect.bottom + 4);
        const rawLeft = isRtl
            ? inputRect.left
            : inputRect.right - ICON_BUTTON_SIZE_PX;
        const left = Math.max(
            4,
            Math.min(rawLeft, viewport.width - ICON_BUTTON_SIZE_PX - 4)
        );
        return { visible: true, top, left, dockedOutside: true };
    }

    const top = Math.round(
        inputRect.top + (inputRect.height - ICON_BUTTON_SIZE_PX) / 2
    );
    const left = Math.round(
        isRtl
            ? inputRect.left + clearance
            : inputRect.right - clearance - ICON_BUTTON_SIZE_PX
    );

    return { visible: true, top, left, dockedOutside: false };
}

export function isEligiblePasswordInput(
    node: unknown,
    revealedInputs?: WeakSet<HTMLInputElement>
): node is HTMLInputElement {
    if (!(node instanceof HTMLInputElement)) {
        return false;
    }
    const isTemporarilyRevealed =
        node.type === 'text' && Boolean(revealedInputs?.has(node));
    if ((node.type !== 'password' && !isTemporarilyRevealed) || node.disabled || node.readOnly) {
        return false;
    }
    const style = window.getComputedStyle(node);
    if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        Number(style.opacity) === 0
    ) {
        return false;
    }
    return true;
}

export function collectTrailingAdornmentRects(
    input: HTMLInputElement
): BoxRect[] {
    const rects: BoxRect[] = [];
    const wrapper = input.parentElement;
    if (!wrapper) {
        return rects;
    }

    const candidates = wrapper.querySelectorAll(
        'button, [role="button"], svg, a, [data-lastpass-icon-root], com-1password-button'
    );
    for (const el of Array.from(candidates)) {
        if (el === input || el.contains(input)) continue;
        if (el.getAttribute('data-keymoji-host') === 'true') continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.width <= 96) {
            rects.push({
                top: r.top,
                left: r.left,
                right: r.right,
                bottom: r.bottom,
                width: r.width,
                height: r.height
            });
        }
    }

    return rects;
}

/**
 * Recursively discovers eligible password inputs inside document and any open
 * ShadowRoot trees encountered. Closed ShadowRoots are naturally skipped
 * without errors or prototype monkey-patching.
 */
export function discoverPasswordInputs(
    root: Document | ShadowRoot,
    revealedInputs?: WeakSet<HTMLInputElement>
): HTMLInputElement[] {
    const found: HTMLInputElement[] = [];
    const seen = new Set<HTMLInputElement>();

    const walk = (container: Document | ShadowRoot): void => {
        const selector = revealedInputs
            ? 'input[type="password"], input[type="text"]'
            : 'input[type="password"]';
        const inputs = container.querySelectorAll(selector);
        for (const node of Array.from(inputs)) {
            if (isEligiblePasswordInput(node, revealedInputs) && !seen.has(node)) {
                seen.add(node);
                found.push(node);
            }
        }

        const elements = container.querySelectorAll('*');
        for (const el of Array.from(elements)) {
            if (el.shadowRoot) {
                walk(el.shadowRoot);
            }
        }
    };

    walk(root);
    return found;
}
