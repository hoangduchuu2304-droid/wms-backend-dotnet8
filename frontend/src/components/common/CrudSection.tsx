import type { ReactNode } from 'react';

type CrudSectionProps = {
  title: string;
  form: ReactNode;
  table: ReactNode;
  actionLabel: string;
  onSubmit: () => void;
};

export function CrudSection({ title, form, table, actionLabel, onSubmit }: CrudSectionProps) {
  return (
    <section className="stack gap-lg">
      <div className="panel">
        <div className="panel-header">
          <h2>{title}</h2>
          <button className="primary-btn" onClick={onSubmit}>{actionLabel}</button>
        </div>
        {form}
      </div>
      <div className="panel">{table}</div>
    </section>
  );
}
