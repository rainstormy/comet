# Changelog

This file documents all notable changes to this project.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
### Changed
- `noRepeatedSubjects`: Accept subjects that only differ from a previous subject by the presence of whitespace between words, e.g. `Make a synchronous request` and `Make asynchronous request`.
- `useConciseSubjects`, `useLineWrapping`: Count astral characters like emoji as 1 character instead of 2.
- Make the last `--default-branch` argument take precedence when provided multiple times in the CLI.
- Reject unexpected leading CLI arguments instead of ignoring them.

### Fixed
- Skip signature verification in the CLI when `log.showSignature` is enabled in the Git configuration.
- Decode non-ASCII commit messages correctly in the CLI when `i18n.logOutputEncoding` is not UTF-8 in the Git configuration.
- `useAuthorEmailPatterns`, `useAuthorNamePatterns`, `useCommitterEmailPatterns`, `useCommitterNamePatterns`: Reject values that only partially match a pattern when multiple patterns are configured, e.g. `not-noreply@github.com` when the last pattern is `noreply@github\.com`.
- `useAuthorEmailPatterns`, `useAuthorNamePatterns`, `useCommitterEmailPatterns`, `useCommitterNamePatterns`: Evaluate each pattern separately to prevent backreferences such as `\1` from referring to groups in other patterns.

## [2.1.6] - 2026-12-22
### Changed
- Require trailers after ordinary text to be preceded by a blank line unless the keys are hyphenated such as `Co-authored-by:` or `Signed-off-by:`.
- Raise a warning in GitHub Actions when a pull request has 250 commits or more, as the GitHub REST API only returns the first 250 commits for Comet to check.
- Increase the page size of GitHub REST API requests from 30 commits to 100 commits per page.

### Fixed
- Report malformed GitHub REST API responses as errors instead of crashing.
- Declare complete URL strings instead of constructing them from string fragments.
- `useImperativeSubjects`: Accept `allay`, `alkalise`/`alkalize`, `apportion`, `arc`, `axe`, `backlight`, `bandy`, `barrel`, `batten`, `bench`, `bifurcate`, `bike`, `blanket`, `blare`, `blitz`, `blockade`, `blunt`, `bookend`, `bottleneck`, `bracket`, `brainstorm`, `bulldoze`, `cannibalise`/`cannibalize`, `catalogue`, `catalyse`/`catalyze`, `cede`, `checkmate`, `chisel`, `chivvy`, `cinch`, `cleave`, `clobber`, `clump`, `cocoon`, `cocreate`, `coddle`, `codevelop`, `coedit`, `cohost`, `conflate`, `conjoin`, `corral`, `costar`, `cowrite`, `cozen`, `cue`, `damp`, `debilitate`, `debrief`, `decelerate`, `declassify`, `declaw`, `decoy`, `defog`, `demarcate`, `demotivate`, `demount`, `meter`, `overpay`, `overperform`, `overprice`, `overvolt`, `subscript`, `superscript`, `tee`, `teeter`, `telegraph`, `tunnel`, `undercharge`, `underclock`, `underpay`, `underperform`, `underpin`, `underplay`, `underprice`, `undervolt`, `underwhelm`, `underwrite`, `untrace`, `upmix`, `watermark`.

## [2.1.5] - 2026-12-12
### Changed
- `useAuthorEmailPatterns`, `useAuthorNamePatterns`, `useCommitterEmailPatterns`, `useCommitterNamePatterns`: Report invalid regular expressions as configuration errors.
- `useAuthorEmailPatterns`, `useAuthorNamePatterns`, `useCommitterEmailPatterns`, `useCommitterNamePatterns`: Ignore blank patterns instead of rejecting every commit.

### Fixed
- Exit with code 1 instead of 2 on network failures and unexpected errors, and include the URL in network error messages.
- `noBlankSubjects`: Reject subjects that only contain code spans without letters or digits.
- `useLineWrapping`: Ignore trailing whitespace such as Markdown line breaks.
- `useImperativeSubjects`: Accept `defrag`, `deinterlace`, `deionise`/`deionize`, `delaminate`, `demineralise`/`demineralize`, `demist`, `demo`, `depilate`, `deplane`, `deplatform`, `derisk`, `detrain`, `detune`, `diagram`, `downmix`, `factorise`/`factorize`, `firewall`, `footnote`, `forage`, `foray`, `gamify`, `geofence`, `geotag`, `graph`, `iconify`, `interoperate`, `interpenetrate`, `jitter`, `message`, `metabolise`/`metabolize`, `misconstrue`, `miscount`, `misdeal`, `misdeliver`, `misdiagnose`, `misdial`, `misestimate`, `misfile`, `misfire`, `misprint`, `misprize`, `mispronounce`, `misquote`, `misread`, `misremember`, `misreport`, `mistime`, `mistranslate`, `outpace`, `overcomplicate`, `overcook`, `overexpose`, `overextend`, `overfeed`, `overtax`, `overthink`, `precook`, `predate`, `prerecord`, `preregister`, `preschedule`, `preselect`, `pretest`, `recontextualise`/`recontextualize`, `redelegate`, `redeliver`, `reengineer`, `refocus`, `refold`, `reforge`, `reformulate`, `reoccur`, `reoffend`, `screenshare`, `shadowban`, `shortlist`, `signpost`, `slosh`, `slot`, `staple`, `star`, `starch`.

## [2.1.4] - 2026-12-07
### Changed
- Reject `git.defaultBranch` values that are blank or start with `-`.

### Fixed
- Decode local Git logs as UTF-8 streams to prevent corruption of non-ASCII characters in large Git logs.
- Make the example configuration in the CLI `--help` valid.
- `noUnexpectedPunctuation`, `useConciseSubjects`, `useLineWrapping`: Report character ranges correctly for subjects and body lines with astral characters like emoji.
- `noUnexpectedPunctuation`: Highlight trailing emoji shortcodes correctly after emoji with variation selectors or zero-width joiners.
- `useImperativeSubjects`: Accept `autocapitalise`/`autocapitalize`, `autoclave`, `backpropagate`, `backstop`, `backtest`, `bin`, `binarise`/`binarize`, `blackhole`, `blog`, `blueprint`, `bluff`, `caption`, `copyedit`, `deblur`, `debone`, `despawn`, `recluster`, `recompress`, `redock`, `redownload`, `redraft`, `reembed`, `reencrypt`, `refile`, `refilter`, `refinance`, `reflash`, `reglaze`, `regrade`, `regraft`, `rehost`, `rehouse`, `reidentify`, `reinject`, `reorient`/`reorientate`, `repaginate`, `repost`, `repot`, `resegment`, `reselect`, `respawn`, `respecify`, `respool`, `respray`, `resubscribe`, `rethread`, `retile`, `retime`, `retool`, `retransmit`, `retweet`, `retype`, `reunify`, `source`, `spook`, `spool`, `tweet`, `uglify`, `ululate`, `unalias`, `unban`, `unbar`, `unbend`, `unbolt`, `unbookmark`, `uncompress`, `unconfigure`, `unenroll`, `unfavorite`/`unfavourite`, `unfetter`, `unflag`, `unjam`, `unloose`, `unmake`, `unmap`, `unmark`, `unmock`, `unquarantine`, `unspool`, `unstack`, `unstar`, `unstick`, `unstitch`, `unstrap`, `unstring`, `unsuspend`.

## [2.1.3] - 2026-12-01
### Changed
- `useImperativeSubjects`: Reject `do not` and modal verbs (`can`, `could`, `may`, `might`, `must`, `ought`, `shall`, `should`, `will`, `would`) unless whitelisted.

### Fixed
- `useConciseSubjects`, `useIssueLinks`: Stop skipping subjects with long numbers or words like `defaced` which were mistaken for hexadecimal dependency versions.
- `useImperativeSubjects`: Accept `autocommit`, `autoconfigure`, `autocorrect`, `autodeploy`, `autohide`, `autoimport`, `automount`, `autoplay`, `autopopulate`, `autorefresh`, `autoresize`, `autorestart`, `autorotate`, `autoscroll`, `autosize`, `autostart`, `autosync`, `autoupgrade`, `daemonise`/`daemonize`, `datestamp`, `daub`, `deidentify`, `doublecheck`, `graylist`/`greylist`, `grep`, `heapify`, `increment`, `key`, `keyframe`, `misaddress`, `misalign`, `misallocate`, `misapply`, `misapprehend`, `misappropriate`, `misassign`, `misattribute`, `misbehave`, `miscalculate`, `miscast`, `mischaracterise`/`mischaracterize`, `misclassify`, `miscommunicate`, `misconceive`, `misgauge`, `misgovern`, `misguide`, `mishandle`, `mishear`, `misidentify`, `misinform`, `mislabel`, `mismanage`, `mismatch`, `misname`, `misroute`, `misrule`, `mistype`, `ping`, `postprocess`, `precache`, `precalculate`, `precheck`, `precondition`, `preformat`, `preheat`, `preinstall`, `prejudge`, `preset`, `preshrink`, `prevalidate`, `promisify`, `reacquire`, `reattempt`, `rebid`, `rebill`, `rebind`, `reblog`, `rebundle`, `rebut`, `recalculate`, `recalibrate`, `redaub`.

## [2.1.2] - 2026-11-17
### Fixed
- `useImperativeSubjects`: Accept `autosuggest`, `benchmark`, `bookmark`, `bulletproof`, `checksum`, `codesign`, `crossfade`, `crosslink`, `deanonymise`/`deanonymize`, `debias`, `debrand`, `debuff`, `decluster`, `decolonise`, `deconfigure`, `deconflict`, `deconstruct`, `decrement`, `deemphasise`/`deemphasize`, `deenergise`, `deescalate`/`de-escalate`, `deflicker`, `defragment`, `defund`, `deice`, `deinitialise`/`deinitialize`, `deinstall`, `deintensify`, `demangle`, `demilitarise`, `demonetise`/`demonetize`, `demultiplex`, `denationalise`, `deoptimise`/`deoptimize`, `depolarise`/`depolarize`, `depollute`, `depressurise`/`depressurize`, `deprovision`, `dereference`, `deregulate`, `derestrict`, `desanitise`, `desaturate`, `deselect`, `desensitise`/`desensitize`, `desync`, `detangle`, `detox`, `devendor`, `devirtualise`/`devirtualize`, `dewater`, `disaggregate`, `disassemble`, `disassociate`, `disavow`, `disembed`, `disempower`, `disenrol`/`disenroll`, `disestablish`, `disintensify`, `disinvest`, `disjoin`, `downcast`, `downlevel`, `downprioritise`, `downsample`, `downscope`, `downweight`, `fastforward`/`fast-forward`, `fixate`, `frontload`, `fuzz`, `gaslight`, `gatekeep`, `genericise`/`genericize`, `geocode`, `geolocate`, `greenlight`, `handshake`, `hardlink`, `hotlink`, `hotload`, `hotpatch`, `lex`, `livestream`, `misconfigure`, `mispredict`, `multithread`, `obsolete`, `offboard`, `overallocate`, `overcommit`, `overcount`, `overengineer`, `overfetch`, `overfit`, `overprovision`, `overrender`, `oversample`, `overscan`, `overspecify`, `oversubscribe`, `pentest`, `piggyback`, `pipeline`, `playtest`, `preallocate`, `preconfigure`, `prepopulate`, `preprocess`, `preprovision`, `preseed`, `presort`, `prestage`, `pretrain`, `productionise`/`productionize`, `prototype`, `quiesce`, `rearchitect`, `reattach`, `reencode`, `reescalate`, `relayout`, `relicense`, `repin`, `repoint`, `reprovision`, `rerender`, `resample`, `reseed`, `reskill`, `reskin`, `retest`, `screencast`, `screenshot`, `script`, `segfault`, `shortcut`, `sidestep`, `softcode`, `softlock`, `spellcheck`, `spoof`, `subnet`, `subtype`, `superclass`, `supertype`, `swizzle`, `telemeter`, `template`, `terraform`, `tessellate`, `theme`, `thunk`, `timestamp`, `transcode`, `typecast`, `typeset`, `unbias`, `uncap`, `unclamp`, `unclutter`, `undercommit`, `undercount`, `underfit`, `underprovision`, `undersample`, `undershoot`, `underspecify`, `undersubscribe`, `unflatten`, `unhardcode`, `uninhibit`, `uninitialise`/`uninitialize`, `unnormalise`, `unpatch`, `unpause`, `unprotect`, `unprovision`, `unschedule`, `unscope`, `unshift`, `unstub`, `unsubclass`, `unsuppress`, `untaint`, `untemplate`, `unvendor`, `unwatch`, `unyield`, `upsample`, `upskill`, `upstream`, `uptick`, `upweight`, `whitelabel`/`white-label`, `wireframe`, `zeroise`/`zeroize`.
- `useSignedCommits`: Accept SHA-256 signatures from the `gpgsig-sha256` commit header when using the Comet CLI.

## [2.1.1] - 2026-11-10
### Fixed
- `useImperativeSubjects`: Accept `autoapprove`, `autoassign`, `autoclose`, `autodetect`, `autodiscover`, `autogenerate`, `autoincrement`, `autoinstall`, `autolabel`, `autoload`, `autoreload`, `autorun`, `autotag`, `bucket`, `canonicalise`/`canonicalize`, `checkpoint`, `componentise`/`componentize`, `concat`, `cordon`, `curtain`, `decrypt`, `defang`, `deindex`, `denest`, `deobfuscate`, `depersonalise`/`depersonalize`, `deregister`, `descope`, `desugar`, `detokenise`/`detokenize`, `downscale`, `exfiltrate`, `garbage`, `hardwire`, `hotswap`, `hyperlink`, `imbue`, `linkify`, `monomorphise`/`monomorphize`, `multiplex`, `parenthesise`/`parenthesize`, `polymorphise`/`polymorphize`, `precompute`, `predefine`, `preinitialise`/`preinitialize`, `prewarm`, `pseudonymise`/`pseudonymize`, `rasterise`/`rasterize`, `reauthenticate`, `reauthorise`/`reauthorize`, `rebalance`, `recategorise`/`recategorize`, `rechunk`, `reclassify`, `recode`, `recolor`/`recolour`, `recombine`, `recompute`, `recurse`, `redeclare`, `refetch`, `rehash`, `rehome`, `reimport`, `reindex`, `reinitialise`/`reinitialize`, `reinvent`, `rejig`, `rekey`, `relaunch`, `renormalise`/`renormalize`, `renumber`, `renumerate`, `reparent`, `repartition`, `replatform`, `repopulate`, `reprioritise`/`reprioritize`, `rescan`, `resequence`, `reshard`, `restack`, `restream`, `resync`, `retheme`, `retokenise`/`retokenize`, `retrain`, `retrofit`, `reupload`, `reverify`, `shard`, `sideload`, `spec`, `squelch`, `tabify`, `tarball`, `timebox`, `tombstone`, `transclude`, `transliterate`, `uncache`, `uncolor`/`uncolour`, `uncurry`, `undeprecate`, `undock`, `unfollow`, `unhide`, `unhighlight`, `uninline`, `unnest`, `unquote`, `unredact`, `unreserve`, `unrestrict`, `unshard`, `unshare`, `unthrottle`, `unwire`, `upcast`, `upscale`, `vectorise`/`vectorize`, `vendorise`.

## [2.1.0] - 2026-11-05
### Added
- New rule: `noCapitalisedSubjects`. Disabled by default.
- New rule: `noExcessiveBlankLines`. Enabled by default.
- New rule: `useConventionalCommits`. Disabled by default.
- New token configuration to recognise prefixes of Conventional Commits: `tokens.conventionalCommits`.
- `useCapitalisedSubjects`: Warn if it is enabled simultaneously with `noCapitalisedSubjects`.

### Changed
- `noBlankSubjects`, `noSingleWordSubjects`, `useCapitalisedSubjects`, `useConciseSubjects`, `useImperativeSubjects`, and `useIssueLinks` ignore prefixes of Conventional Commits configured in `tokens.conventionalCommits`.
- `useEmptyLineBeforeBody`: Stop reporting excessive blank lines in the beginning of the message body. This is now reported by `noExcessiveBlankLines` instead.

### Fixed
- Print hyperlinks to rule documentation in plain text in GitHub Actions.
- `useImperativeSubjects`: Accept `allowlist`, `anonymise`/`anonymize`, `autocomplete`, `autofix`, `autoformat`, `autolink`, `autosave`, `autoscale`, `autowire`, `backfill`, `backport`, `bikeshed`, `blocklist`, `bootstrap`, `chug`, `chunk`, `containerise`/`containerize`, `curry`, `debloat`, `debounce`, `declutter`, `dedupe`, `deflake`, `delink`, `delist`, `denoise`, `denormalise`/`denormalize`, `denylist`, `deprioritise`/`deprioritize`, `disambiguate`, `dogfood`, `downcase`, `downsize`, `downvote`, `elide`, `expunge`, `externalise`/`externalize`, `fingerprint`, `fuse`, `gate`, `hotfix`, `ideate`, `jsonify`, `lowercase`, `malform`, `malfunction`, `misform`, `monkeypatch`, `nebulise`/`nebulize`, `onboard`, `paginate`, `pluralise`/`pluralize`, `polyfill`, `port`, `preconnect`, `preempt`, `prefetch`, `preload`, `prepend`, `randomise`/`randomize`, `reactivate`, `rebrand`, `recapitalise`/`recapitalize`, `reconnect`, `redact`, `reexport`, `refix`, `reflow`, `rehydrate`, `reindent`, `relabel`, `relink`, `relist`, `remap`, `repackage`, `replay`, `repurpose`, `rerun`, `rescope`, `resend`, `respell`, `restyle`, `resubmit`, `retag`, `retarget`, `rethrow`, `retitle`, `retrigger`, `rewind`, `rewire`, `reword`, `rewrap`, `sandbox`, `scope`, `shim`, `singularise`/`singularize`, `slugify`, `snapshot`, `subclass`, `sync`, `templatise`/`templatize`, `typecheck`, `unarchive`, `unblock`, `unbreak`, `uncomment`, `undelete`, `unescape`, `unexport`, `unfix`, `unignore`, `unlink`, `unlist`, `unmount`, `unmute`, `unpin`, `unpublish`, `unregister`, `unskip`, `unstash`, `untag`, `untrack`, `upcase`, `uppercase`, `upsize`, `upvote`, `virtualise`/`virtualize`.

## [2.0.0] - 2026-10-22
### Added
- New command-line interface (CLI) to check commits locally: `comet`. Published to npm as [`@rainstormy/comet`](https://www.npmjs.com/package/@rainstormy/comet).
- Shareable, extensible JSON configuration files for the CLI and GitHub Actions, including an official JSON schema.
- New GitHub Action input: `config-path`.
- Default rulesets for a zero-configuration setup.
- New rule: `noBlankSubjects`. Enabled by default.
- New rule: `noExcessiveCommitsPerBranch`. Enabled by default in GitHub Actions with a limit of 10 commits.
- New rule: `useSignedCommits`. Enabled by default.
- `useImperativeSubjects`: Warn about redundant whitelist entries in the configuration.
- `useIssueLinks`: Warn about missing issue link token configuration.
- Offending characters are now highlighted in commit messages that break the rules.

### Changed
- **BREAKING:** New project name: Comet.
- **BREAKING:** The `rainstormy/github-action-validate-commit-messages` action has been renamed to `rainstormy/comet`.
- **BREAKING:** Existing rules have been renamed and adapted to the default rulesets:
  - `acknowledged-author-email-addresses` -> `useAuthorEmailPatterns`. Disabled by default.
  - `acknowledged-author-names` -> `useAuthorNamePatterns`. Disabled by default.
  - `acknowledged-committer-email-addresses` -> `useCommitterEmailPatterns`. Disabled by default.
  - `acknowledged-committer-names` -> `useCommitterNamePatterns`. Disabled by default.
  - `capitalised-subject-lines` -> `useCapitalisedSubjects`. Enabled by default.
  - `empty-line-after-subject-lines` -> `useEmptyLineBeforeBody`. Enabled by default.
  - `imperative-subject-lines` -> `useImperativeSubjects`. Enabled by default.
  - `issue-references-in-subject-lines` -> `useIssueLinks`. Disabled by default.
  - `limit-length-of-body-lines` -> `useLineWrapping`. Enabled by default with a character limit of 72 characters per line.
  - `limit-length-of-subject-lines` -> `useConciseSubjects`. Enabled by default with a character limit of 50 characters.
  - `multi-word-subject-lines` -> `noSingleWordSubjects`. Enabled by default.
  - `no-co-authors` -> `noRestrictedTrailers`. Disabled by default.
  - `no-merge-commits` -> `noMergeCommits`. Enabled by default.
  - `no-revert-revert-commits` -> `noRevertReverts`. Enabled by default in GitHub Actions.
  - `no-squash-commits` -> `noSquashMarkers`. Enabled by default in GitHub Actions.
  - `no-trailing-punctuation-in-subject-lines` -> `noUnexpectedPunctuation`. Enabled by default.
  - `no-unexpected-whitespace` -> `noExcessiveWhitespace`. Enabled by default.
  - `unique-subject-lines` -> `noRepeatedSubjects`. Enabled by default in GitHub Actions.
- Rule violations are now grouped by commit instead of by rule.
- [Upgrade Node.js to 24](https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners).
- Upgrade GitHub REST API version to 2026-03-10.

### Removed
- **BREAKING:** Obsolete GitHub Action inputs (replaced by configuration files):
  - `rules`. Replaced by the `rules` object in configuration files.
  - `acknowledged-author-email-addresses--patterns`. Replaced by `rules.useAuthorEmailPatterns.options.patterns`.
  - `acknowledged-author-names--patterns`. Replaced by `rules.useAuthorNamePatterns.options.patterns`.
  - `acknowledged-committer-email-addresses--patterns`. Replaced by `rules.useCommitterEmailPatterns.options.patterns`.
  - `acknowledged-committer-names--patterns`. Replaced by `rules.useCommitterNamePatterns.options.patterns`.
  - `imperative-subject-lines--whitelist`. Replaced by `rules.useImperativeSubjects.options.whitelist`.
  - `issue-references-in-subject-lines--allowed-positions`. Replaced by `rules.useIssueLinks.options.position`.
  - `issue-references-in-subject-lines--patterns`. Replaced by `tokens.issueLinks.prefixes` and `tokens.issueLinks.wildcards`.
  - `limit-length-of-body-lines--max-characters`. Replaced by `rules.useLineWrapping.options.maxLength`.
  - `limit-length-of-subject-lines--max-characters`. Replaced by `rules.useConciseSubjects.options.maxLength`.
  - `no-squash-commits--disallowed-prefixes`. No longer configurable.
  - `no-trailing-punctuation-in-subject-lines--whitelist`. No longer configurable.
- **BREAKING:** Major-only version tags such as `v1` and `v2` are no longer published. Pin the `rainstormy/comet` action to a commit SHA (recommended) or a full version tag (e.g. `v2.0.0`) instead.

### Fixed
- `noUnexpectedPunctuation`: Improve recognition of hyphenated words, apostrophes, and names containing punctuation.
- `useImperativeSubjects`: Accept `adjectify`, `adjectivise`/`adjectivize`, `adventure`, `adverbialise`/`adverbialize`, `alight`, `ambulate`, `autobuild`, `autocompile`, `autosquash`, `autoupdate`, `blench`, `blubber`, `chafe`, `cherrypick`/`cherry-pick`, `chortle`, `coalesce`, `cohere`, `combobulate`, `commiserate`, `condole`, `dally`, `decompile`, `defocus`, `desolder`, `discombobulate`, `disfocus`, `dither`, `empathise`/`empathize`, `forcepush`/`force-push`, `hike`, `knead`, `languish`, `lint`, `meditate`, `opine`, `perambulate`, `pique`, `prebuild`, `precompile`, `prioritise`/`prioritize`, `provision`, `quibble`, `reambulate`, `recombobulate`, `recompile`, `reminisce`, `reposition`, `reseparate`, `resolder`, `restage`, `ruminate`, `skyrocket`, `snooze`, `solder`, `soothe` (corrected from `sooth`), `stroll`, `substantify`, `substantivise`/`substantivize`, `tarry`, `tinker`, `toddle`, `transpile`, `triage`, `unbundle`, `undulate`, `unsolder`, `unstage`, `vendor`, `version`, `vouch`, `waft`, `waltz`, `wheedle`, `wilt`, `winnow`, `yodel`.

## [1.1.9] - 2025-07-27
### Fixed
- Bundle size reduction: Call the GitHub REST API directly, dropping the [GitHub Actions Toolkit](https://github.com/actions/toolkit) (−971 KB difference).
- Bundle size reduction: Use [Valibot](https://github.com/fabian-hiller/valibot) for data validation, dropping [Zod](https://github.com/colinhacks/zod) (−58 KB difference).
- `imperative-subject-lines`: Accept `cross-check`, `deconsolidate`, `outfigure`, `outguess`, `outthink`, `overreach`, `preenact`/`pre-enact`, `prefigure`, `pre-release`, `prerender`/ `pre-render`, `recheck`/`re-check`, `reenable`/`re-enable`, `reenact`/ `re-enact`, `uncheck`, `unconsolidate`, `unresolve`, `unset`, `unsettle`, `untick`, `upsert`.

## [1.1.8] - 2025-03-31
### Fixed
- Downgrade [Undici](https://github.com/nodejs/undici) to 6.21.2 to preserve compatibility with Node.js 20.

## [1.1.7] - 2025-03-30
### Fixed
- `limit-length-of-subject-lines`: Accept hexadecimal hash codes and semantic version numbers with prerelease segments.
- `imperative-subject-lines`: Accept `deallocate`, `decommission`, `dequeue`, `digitalise`/`digitalize`, `digitise`/`digitize`, `enqueue`, `generify`, `mislexicalise`/`mislexicalize`, `misparse`, `mistokenise`/`mistokenize`, `prerelease`, `professionalise`/`professionalize`, `quantise`/`quantize`, `reallocate`, `reassign`, `recollapse`, `recommission`, `recommit`, `recouple`, `redeploy`, `regroup`, `remerge`, `requeue`, `re-read`, `rerelease`/`re-release`, `retrap`, `robustify`, `tokenise`/`tokenize`, `unassign`, `unblur`, `unbump`, `uncollapse`, `uncommit`, `uncouple`, `undeploy`, `unfocus`, `ungroup`, `unmerge`, `unpair`, `unrelease`, `unsquash`, `untrap`, `unzoom`.

## [1.1.6] - 2024-10-28
### Fixed
- `imperative-subject-lines`: Accept `autocreate`, `autodelete`, `autofill`, `autofire`, `autofocus`, `autojoin`, `automerge`, `autorelease`, `modularise`/`modularize`, `postfix`, `prefill`.

## [1.1.5] - 2024-05-20
### Changed
- Use [pnpm](https://pnpm.io) as the package manager instead of [Yarn PnP](https://yarnpkg.com).

### Fixed
- `imperative-subject-lines`: Accept `alias`, `inline`, `proxy`, `reroute`.

## [1.1.4] - 2023-12-18
### Fixed
- `imperative-subject-lines`: Accept `coauthor`/`co-author`, `colocate`/`co-locate`, `collocate`, `copilot`/`co-pilot`, `deauthenticate`, `deauthorise`/`deauthorize`, `deorbit`, `parameterise`/`parameterize`/`parametrise`/`parametrize`, `remix`, `unauthorise`/`unauthorize`.

## [1.1.3] - 2023-11-03
### Fixed
- `imperative-subject-lines`: Accept `decouple`.

## [1.1.2] - 2023-10-20
### Changed
- [Upgrade to Node.js 20](https://github.blog/changelog/2023-09-22-github-actions-transitioning-from-node-16-to-node-20).

## [1.1.1] - 2023-09-09
### Fixed
- Bundle size reduction: Remove unnecessary Yarn PnP binaries from the tarball archive (−41 MB difference).

## [1.1.0] - 2023-05-04
### Added
- New rule: `unique-subject-lines`.

### Fixed
- `limit-length-of-subject-lines`: Accept semantic version updates (i.e. subject lines that end with `to X.Y.Z`).
- `limit-length-of-body-lines`: Accept lines that contain an `https://` URL.

## [1.0.1] - 2023-04-17
### Added
- [MIT license](https://choosealicense.com/licenses/mit).

### Fixed
- `imperative-subject-lines`: Accept `scaffold`.

## [1.0.0] - 2023-04-01
### Added
- New GitHub Action: `rainstormy/github-action-validate-commit-messages`.
- New rule: `acknowledged-author-email-addresses`.
- New rule: `acknowledged-author-names`.
- New rule: `acknowledged-committer-email-addresses`.
- New rule: `acknowledged-committer-names`.
- New rule: `capitalised-subject-lines`.
- New rule: `empty-line-after-subject-lines`.
- New rule: `imperative-subject-lines`.
- New rule: `issue-references-in-subject-lines`.
- New rule: `limit-length-of-body-lines`.
- New rule: `limit-length-of-subject-lines`.
- New rule: `multi-word-subject-lines`.
- New rule: `no-co-authors`.
- New rule: `no-merge-commits`.
- New rule: `no-revert-revert-commits`.
- New rule: `no-squash-commits`.
- New rule: `no-trailing-punctuation-in-subject-lines`.
- New rule: `no-unexpected-whitespace`.

[unreleased]: https://github.com/rainstormy/comet/compare/v2.1.6...HEAD
[2.1.6]: https://github.com/rainstormy/comet/compare/v2.1.5...v2.1.6
[2.1.5]: https://github.com/rainstormy/comet/compare/v2.1.4...v2.1.5
[2.1.4]: https://github.com/rainstormy/comet/compare/v2.1.3...v2.1.4
[2.1.3]: https://github.com/rainstormy/comet/compare/v2.1.2...v2.1.3
[2.1.2]: https://github.com/rainstormy/comet/compare/v2.1.1...v2.1.2
[2.1.1]: https://github.com/rainstormy/comet/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/rainstormy/comet/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/rainstormy/comet/compare/v1.1.9...v2.0.0
[1.1.9]: https://github.com/rainstormy/comet/compare/v1.1.8...v1.1.9
[1.1.8]: https://github.com/rainstormy/comet/compare/v1.1.7...v1.1.8
[1.1.7]: https://github.com/rainstormy/comet/compare/v1.1.6...v1.1.7
[1.1.6]: https://github.com/rainstormy/comet/compare/v1.1.5...v1.1.6
[1.1.5]: https://github.com/rainstormy/comet/compare/v1.1.4...v1.1.5
[1.1.4]: https://github.com/rainstormy/comet/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/rainstormy/comet/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/rainstormy/comet/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/rainstormy/comet/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/rainstormy/comet/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/rainstormy/comet/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/rainstormy/comet/releases/tag/v1.0.0
