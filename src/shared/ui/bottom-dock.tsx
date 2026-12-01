import { createContext, type ReactNode, useContext } from 'react';
import { createPortal } from 'react-dom';

const DockContext = createContext<HTMLElement | null>(null);

function BottomDockProvider({
  node,
  children,
}: {
  node: HTMLElement | null;
  children: ReactNode;
}) {
  return <DockContext value={node}>{children}</DockContext>;
}

function BottomDock({ children }: { children: ReactNode }) {
  const node = useContext(DockContext);

  return node
    ? createPortal(
        <div className="pointer-events-auto border-t border-border bg-background">
          {children}
        </div>,
        node,
      )
    : null;
}

export { BottomDock, BottomDockProvider };
