import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { usePdfErrorStore } from '@/store/pdfErrorStore'

const SECTION_LABELS: Record<string, string> = {
  personalInfo: 'Personal info — name, email and phone number',
  experience: 'Work experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
}

export function PdfErrorDialog() {
  const open = usePdfErrorStore((s) => s.open)
  const missing = usePdfErrorStore((s) => s.missing)
  const message = usePdfErrorStore((s) => s.message)
  const dismiss = usePdfErrorStore((s) => s.dismiss)

  const isIncomplete = missing.length > 0

  return (
    <Dialog open={open} onOpenChange={(next) => !next && dismiss()}>
      <DialogContent className="p-10">
        <DialogHeader className="items-center text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="size-6 text-destructive" />
          </span>
          <DialogTitle className="text-xl">
            {isIncomplete ? 'Almost there' : "Couldn't download PDF"}
          </DialogTitle>
        </DialogHeader>

        <div>
          <DialogDescription className="text-base text-foreground">
            {isIncomplete
              ? 'Fill in these sections before exporting your CV to PDF:'
              : (message ??
                'Something went wrong while generating your PDF. Please try again.')}
          </DialogDescription>

          {isIncomplete && (
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-base text-foreground marker:text-foreground/60">
              {missing.map((item) => (
                <li key={item.section}>
                  {SECTION_LABELS[item.section] ?? item.section}
                </li>
              ))}
            </ul>
          )}
        </div>

        <DialogFooter>
          <Button className="p-4" type="button" onClick={dismiss}>
            OK
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
