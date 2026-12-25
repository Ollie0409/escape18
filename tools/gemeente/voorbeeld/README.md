# Front page per municipality (tools/gemeente)

`gemeente/<id>/` is a page for a young person who got a letter or card about turning 18: five steps, help in the
municipality, two links. It is an example for a conversation with the municipality: noindex, linked from nowhere, no script,
no storage, no municipal logo or house style. National facts are in `nationaal.json`, local help in `data/<id>.json`.

This is the core of the generator of branch `gemeente-generator` (PR #107), with the same data schema plus `hours` and
`cost` per item. When PR #107 is taken up, merge it onto this file instead of adding a second builder.

```
pip install segno                                  # only for the QR code in the PDFs
python3 tools/gemeente/voorpagina.py build --all      # pages and PDFs (Python Playwright and Chrome); --no-pdf skips the PDFs
python3 tools/gemeente/voorpagina.py check
cd tests/e2e && npx playwright test gemeente-front --project=chromium --workers=1
```

Rules for the data: read every item on the official page of the municipality or the organisation on the day in `checked`;
never a personal number; if the page does not say whether it is free, write that it is unknown. Before a page goes to a
municipality, read the items again (holiday closures). The QR code points at the public address, so it works only after the
page is merged and published. The PDFs in `voorbeeld/` are marked as examples; nothing is sent or printed yet.
