---
paths:
  - 'apps/api/src/**'
---

# File storage rules

- Files that must be kept (uploaded by users or generated) go through `FileStorage`: SeaweedFS over the S3 protocol.
- The database keeps only the key, name, type, size, uploader and time.
- The server generates file keys and never puts the user's file name in them.
- The file store is not exposed to the internet. Users download files through the api, after it checks their permission.
- Limit file size and type in the api.
- A feature that stores files has a test that reads a file back from the store.
