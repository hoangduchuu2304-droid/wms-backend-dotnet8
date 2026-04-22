import type { ReactNode } from 'react';

type CrudSectionProps = {
  title: string;
  form: ReactNode;
  table: ReactNode;
  actionLabel: string;
  onSubmit: () => void;
  canCreate?: boolean;
  readOnlyMessage?: string;
};

export function CrudSection({
  title,
  form,
  table,
  actionLabel,
  onSubmit,
  canCreate = true,
  readOnlyMessage,
}: CrudSectionProps) {
  return (
    <section className="stack gap-lg">
      <div className="panel">
        <div className="panel-header">
          <h2>{title}</h2>
          {canCreate ? (
            <button className="primary-btn" onClick={onSubmit}>
              {actionLabel}
            </button>
          ) : null}
        </div>

        {!canCreate && readOnlyMessage ? (
          <div className="alert info">{readOnlyMessage}</div>
        ) : null}

        {form}
      </div>

      <div className="panel">{table}</div>
    </section>
  );
}