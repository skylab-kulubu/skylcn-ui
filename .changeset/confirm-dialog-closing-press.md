---
'@skylab-kulubu/skylcn-ui': patch
---

`ConfirmDialog` runs its action no more once it closes. It stays on screen while it fades out, and a second press on its button in that time ran the action again, or ran it after Cancel.
