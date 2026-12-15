import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { Input } from '@/shared/ui/input'
import { playlistNameSchema, type PlaylistName } from '../model/playlist-name'

interface Props { open: boolean; onOpenChange: (open: boolean) => void; title: string; submit: string; name?: string; onSave: (name: string) => void }

/** Asks for a playlist name, for a new playlist or an existing one. */
export function PlaylistDialog({ open, onOpenChange, title, submit, name = '', onSave }: Props) {
  const form = useForm<PlaylistName>({ resolver: zodResolver(playlistNameSchema), values: { name } })
  return (
    <Dialog open={open} onOpenChange={(next) => { onOpenChange(next); if (!next) form.reset() }}>
      <DialogContent>
        <DialogHeader><DialogTitle className="wide">{title}</DialogTitle><DialogDescription>Playlist được lưu trong trình duyệt này.</DialogDescription></DialogHeader>
        <Form {...form}>
          <form noValidate className="grid gap-5" onSubmit={form.handleSubmit((values) => { onSave(values.name); onOpenChange(false); form.reset() })}>
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem><FormLabel>Tên</FormLabel><FormControl><Input autoComplete="off" className="h-14 text-xl!" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <Button type="submit" size="lg">{submit}</Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
