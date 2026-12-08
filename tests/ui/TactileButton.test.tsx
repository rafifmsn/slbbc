import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TactileButton } from '../../src/components/ui/TactileButton';

describe('TactileButton', () => {
  it('activates on click, Enter, and Space keyboard events', () => {
    const onClick = vi.fn();
    render(
      <TactileButton variant="primary" shortcutHint="Enter" onClick={onClick}>
        Mulai Belajar
      </TactileButton>,
    );

    const button = screen.getByRole('button', { name: /Mulai Belajar/i });
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyDown(button, { key: ' ' });

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('blocks clicks and keyboard activation when disabled', () => {
    const onClick = vi.fn();
    render(
      <TactileButton variant="success" disabled onClick={onClick}>
        Terkunci
      </TactileButton>,
    );

    const button = screen.getByRole('button', { name: 'Terkunci' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyDown(button, { key: ' ' });

    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies tv size classes when size="tv"', () => {
    render(
      <TactileButton variant="warning" size="tv">
        Lanjut
      </TactileButton>,
    );

    const button = screen.getByRole('button', { name: 'Lanjut' });
    expect(button.className).toContain('text-2xl');
    expect(button.className).toContain('min-h-[72px]');
  });
});
