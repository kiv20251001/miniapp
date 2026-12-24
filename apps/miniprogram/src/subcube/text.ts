/** 讲解文字中英对照。分包之间不能互相引用，所以各 3D 分包各留一份。 */
export type Text = { zh: string; en: string }

export const pick = (text: Text, en: boolean) => (en ? text.en : text.zh)
