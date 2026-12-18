import type { ContentBlock } from '../../types/content';
import { RevealBlock } from './RevealBlock';

interface BlockRendererProps {
  blocks: ContentBlock[];
  light?: boolean;
  className?: string;
  baseDelay?: number;
}

export function BlockRenderer({
  blocks,
  light = false,
  className = '',
  baseDelay = 0.14,
}: BlockRendererProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className={className}>
      {blocks.map((block, idx) => {
        const delay = baseDelay + idx * 0.06;
        if (block.type === 'quote') {
          return (
            <RevealBlock key={block.id} delay={delay}>
              <blockquote
                className={`editorial-inline-quote ${light ? 'is-light' : ''}`}
              >
                {block.text}
              </blockquote>
            </RevealBlock>
          );
        }
        if (block.type === 'note') {
          return (
            <RevealBlock key={block.id} delay={delay}>
              <p
                className={`glass-surface ${
                  light ? 'glass-champagne' : 'glass-crystal'
                } editorial-inline-note ${light ? 'is-light' : ''}`}
              >
                {block.text}
              </p>
            </RevealBlock>
          );
        }
        if (block.type === 'heading') {
          return (
            <RevealBlock key={block.id} delay={delay}>
              <h3 className={`editorial-inline-heading ${light ? 'is-light' : ''}`}>
                {block.text}
              </h3>
            </RevealBlock>
          );
        }
        return (
          <RevealBlock key={block.id} delay={delay}>
            <p className={idx === 0 ? 'maybe-dropcap' : undefined}>{block.text}</p>
          </RevealBlock>
        );
      })}
    </div>
  );
}
