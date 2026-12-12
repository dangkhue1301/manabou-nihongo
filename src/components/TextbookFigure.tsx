import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { BookImage, Maximize2, X } from 'lucide-react';
import type { TextbookIllustration } from '../types/lesson';
import { stripRuby } from '../utils/ruby';
import { RubyText } from './RubyText';
import { ViToggleButton, useViReveal } from './ViToggle';

interface TextbookFigureProps {
  illustration: TextbookIllustration;
  showFurigana: boolean;
  showVietnamese: boolean;
  compact?: boolean;
  collapsibleLabelJp?: string;
  collapsibleLabelVi?: string;
  defaultCollapsed?: boolean;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function TextbookFigure({
  illustration,
  showFurigana,
  showVietnamese,
  compact = false,
  collapsibleLabelJp,
  collapsibleLabelVi,
  defaultCollapsed = false,
}: TextbookFigureProps) {
  const altText = stripRuby(illustration.altJp);
  const [zoomed, setZoomed] = useState(false);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const captionReveal = useViReveal(showVietnamese);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const openLightbox = (e?: MouseEvent<HTMLButtonElement>) => {
    const triggerEl =
      e?.currentTarget instanceof HTMLElement
        ? e.currentTarget
        : document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    previousFocusRef.current = triggerEl;
    setZoomed(true);
  };

  useEffect(() => {
    if (!zoomed) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomed(false);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !modalRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !modalRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [zoomed]);

  if (collapsibleLabelJp && collapsed) {
    return (
      <div className="textbook-figure-collapsed">
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => setCollapsed(false)}
        >
          <BookImage size={15} />
          <span>
            {showVietnamese && collapsibleLabelVi
              ? collapsibleLabelVi
              : collapsibleLabelJp}
          </span>
        </button>
      </div>
    );
  }

  return (
    <>
      <figure
        className={`textbook-figure ${compact ? 'textbook-figure--compact' : ''}`}
      >
        <div className="textbook-figure__bar">
          <span className="textbook-figure__badge">
            <BookImage size={13} />
            <span>
              {showVietnamese
                ? `Minh họa sách · P.${illustration.page}`
                : `テキストイラスト · P.${illustration.page}`}
            </span>
          </span>
          <div className="textbook-figure__bar-actions">
            {collapsibleLabelJp && (
              <button
                type="button"
                className="ghost-btn ghost-btn--sm"
                onClick={() => setCollapsed(true)}
              >
                {showVietnamese ? 'Thu gọn' : '閉じる'}
              </button>
            )}
            <button
              type="button"
              className="ghost-btn ghost-btn--sm"
              onClick={openLightbox}
              aria-label={
                showVietnamese
                  ? `Phóng to minh họa trang ${illustration.page}`
                  : `P.${illustration.page}のイラストを拡大表示`
              }
            >
              <Maximize2 size={13} />
              <span>{showVietnamese ? 'Phóng to' : '拡大'}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          className="textbook-figure__img-btn"
          onClick={openLightbox}
          aria-label={
            showVietnamese
              ? `Xem ảnh gốc: ${illustration.captionVi}`
              : `拡大表示：${altText}`
          }
        >
          <img
            src={illustration.src}
            alt={altText}
            className="textbook-figure__img"
          />
        </button>

        <figcaption className="textbook-figure__caption">
          <div className="textbook-figure__caption-row">
            <span className="jp-text textbook-figure__caption-jp">
              <RubyText text={illustration.captionJp} showFurigana={showFurigana} />
            </span>
            {captionReveal.showButton && (
              <ViToggleButton
                open={captionReveal.isLocalOpen}
                onToggle={captionReveal.toggle}
                label="イラスト説明のベトナム語訳を表示"
              />
            )}
          </div>
          {captionReveal.isShown && (
            <div className="vi-callout vi-callout--compact">
              {illustration.captionVi}
            </div>
          )}
        </figcaption>
      </figure>

      {zoomed && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={altText}
          onClick={() => setZoomed(false)}
        >
          <div
            ref={modalRef}
            className="lightbox-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lightbox-modal__head">
              <span className="textbook-figure__badge">
                <BookImage size={14} />
                <span>
                  {showVietnamese
                    ? `Hình gốc giáo trình · Trang ${illustration.page}`
                    : `テキスト P.${illustration.page}`}
                </span>
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className="ghost-btn ghost-btn--sm"
                onClick={() => setZoomed(false)}
                aria-label={showVietnamese ? 'Đóng ảnh phóng to' : '閉じる'}
              >
                <X size={18} />
              </button>
            </div>
            <div className="lightbox-modal__body">
              <img
                src={illustration.src}
                alt={altText}
                className="lightbox-modal__img"
              />
            </div>
            <div className="lightbox-modal__foot">
              <div className="jp-text">
                <RubyText text={illustration.captionJp} showFurigana={showFurigana} />
              </div>
              {captionReveal.isShown && (
                <div className="vi-sub">{illustration.captionVi}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
