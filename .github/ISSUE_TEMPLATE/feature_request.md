---
name: Feature Request
about: New Feature Suggestion
title: "[FEAT] <Short Feature Description>"
labels: "enhancement"
assignees: ''
---

### User Story
**As** (e.g., store admin)
**I want** (e.g., automatically generate AI descriptions)
**To** (save time when adding products)

### Acceptance Criteria
- [ ] Clicking "Generate" sends a request to the AI ​​API.
- [ ] The description appears in the text field after receiving the response.
- [ ] An error is handled (e.g., no AI tokens).

### Technical Details / Context
* Endpoint: `POST /api/ai/generate-description`
* Schema: `generateDescriptionSchema`
* UI Component: `AddProductDialog`

### Mockups/Screenshots
(Paste optional screenshots here)