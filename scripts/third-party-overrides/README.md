# Third-party license overrides

These files fill the gaps where an installed npm tarball or Cargo registry
package does not carry a standalone license file. They are inputs to
`scripts/generate-third-party-notices.mjs`, not licenses for 一页如歌 itself.
The upstream project keeps its own copyright and license.

| File | Used for | Upstream source |
| --- | --- | --- |
| `npm-format-0.2.2-LICENSE.md` | `format@0.2.2` | <https://github.com/samsonjs/format/blob/master/License.md> |
| `npm-remark-math-6.0.0-LICENSE` | `remark-math@6.0.0` | <https://github.com/remarkjs/remark-math/blob/6.0.0/license> |
| `cargo-alloc-stdlib-BSD-3-Clause-LICENSE.txt` | `alloc-stdlib@0.3.0` | The same BSD-3-Clause text as `alloc-no-stdlib@3.0.0`, from its Cargo package |
| `cargo-defmt-LICENSE-MIT.txt`, `cargo-defmt-LICENSE-APACHE.txt` | `defmt-parser@1.0.0` | <https://github.com/knurling-rs/defmt> (`LICENSE-MIT`, `LICENSE-APACHE`) |
| `cargo-selectors-MPL-2.0-LICENSE.txt` | `selectors@0.38.0` | The same MPL-2.0 text as `cssparser@0.37.0`, from its Cargo package |
| `cargo-webview2-rs-LICENSE.txt` | `webview2-com@0.39.1`, `webview2-com-macros@0.8.1`, `webview2-com-sys@0.39.1` | <https://github.com/wravery/webview2-rs/blob/master/LICENSE> |

Snapshots were taken on 2026-12-21. Upstream files can change; compare before
refreshing the generated notices. The generated `THIRD_PARTY_NOTICES.md`
reproduces these texts and lists which packages use them.
