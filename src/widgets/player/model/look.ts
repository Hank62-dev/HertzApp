import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** The ways to see the music. The order matches uLook in the shader. */
export const LOOKS = [
  { id: 'sphere', name: 'Phồng', note: 'Lưới chấm phẳng, mắt lại thấy những khối cầu đang thở.' },
  { id: 'spiral', name: 'Xoáy', note: 'Trông như xoắn ốc, thật ra toàn là vòng tròn khép kín.' },
  { id: 'wave', name: 'Sóng', note: 'Chỉ có những đường kẻ song song, âm thanh đẩy chúng thành đồi núi.' },
  { id: 'sand', name: 'Cát', note: 'Cát trên mặt kim loại dồn về chỗ đứng yên, mỗi tần số một hình.' },
] as const
export type Look = (typeof LOOKS)[number]['id']

export const useLook = create<{ look: Look; setLook: (look: Look) => void }>()(persist((set) => ({ look: 'sphere', setLook: (look) => set({ look }) }), { name: 'hertz-look', version: 1 }))
