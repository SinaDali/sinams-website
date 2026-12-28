// Images shown in the 3D frames. Drop files into /public/nfts/ and list them here.
// Until a frame has an image, it shows a soft placeholder.
export type Piece = { src?: string; name: string }

// NFTs from Sina's own wallet (the "Collection" island).
export const COLLECTION: Piece[] = [
  { name: '' }, { name: '' }, { name: '' }, { name: '' }, { name: '' }, { name: '' },
]

// StrayKin artwork (the easel on the "Work" island).
export const STRAYKIN: Piece = { name: 'StrayKin' }
