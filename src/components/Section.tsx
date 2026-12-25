import type { ReactNode } from 'react';

/** A ruled section: heading on the left, content on the right. Stacks on phones. */
export const Section = ({ title, id, children }: { title: ReactNode; id?: string; children: ReactNode }) => (
  <section className="grid gap-x-10 gap-y-5 border-t py-10 lg:grid-cols-[14rem_minmax(0,1fr)]" aria-labelledby={id}>
    <h2 id={id} className="text-xl">
      {title}
    </h2>
    <div>{children}</div>
  </section>
);
