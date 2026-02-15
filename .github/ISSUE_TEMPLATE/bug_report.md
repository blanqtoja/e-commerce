---
name: 🐛 Bug Report
about: Bug Report
title: "[BUG] <Brief description of the bug>"
labels: "bug, high-priority"
assignees: ''
---

### Bug Description
The system allows you to add a negative quantity of products to your cart.

### Steps to Reproduce
1. Go to the product X page.
2. Enter "-5" in the quantity field.
3. Click "Add to Cart".

### Expected Behavior
The `updateCartItemQuantitySchema` validation should reject inputs < 1.

### Actual Behavior
Product added with a quantity of -5, and the cart total is negative.

### Environment
- OS: [e.g. macOS]
- Browser [e.g. Chrome 120]