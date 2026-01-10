npm i mkcert -g
mkcert create-ca
mkcert create-cert
to run it locally, update the fileswith your local ip

src/
├── app/
│   ├── page.tsx        // landing / lobby
│   ├── chat/
│   │   └── page.tsx    // video chat room
│   └── layout.tsx
├── components/
│   ├── ui/             // shadcn components
│   ├── VideoBox.tsx
│   ├── ChatBox.tsx
│   └── ChatDrawer.tsx
|   └── BottomControls.tsx
|   
├── lib/
└── styles/
