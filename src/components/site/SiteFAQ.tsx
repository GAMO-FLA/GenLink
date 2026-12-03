import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FAQItem {
  q: string;
  a: React.ReactNode;
}

/** Questions as hairline rows; one open at a time. */
export function SiteFAQ({ items, className }: { items: FAQItem[]; className?: string }) {
  return (
    <AccordionPrimitive.Root type="single" collapsible className={cn('border-t border-site-hairline', className)}>
      {items.map((item, i) => (
        <AccordionPrimitive.Item key={i} value={`item-${i}`} className="border-b border-site-hairline">
          <AccordionPrimitive.Header asChild>
            <h3>
              <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-medium text-site-ink">
                <span className="text-pretty">{item.q}</span>
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-site-hairline text-site-ink transition-[transform,background-color] duration-200 ease-out group-hover:bg-site-ink/[0.06] group-data-[state=open]:rotate-45"
                  aria-hidden="true"
                >
                  <Plus className="size-4" />
                </span>
              </AccordionPrimitive.Trigger>
            </h3>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div className="max-w-[65ch] pb-6 pr-12 leading-7 text-site-body text-pretty">{item.a}</div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
