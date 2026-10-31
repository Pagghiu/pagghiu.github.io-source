Title: 🍁 Sane C++ October 26
Date: 2026-10-31
Category: SaneCppLibraries
Image: 2026-10-31-SaneCppLibrariesUpdate/october-article.png
Slug: site/blog/2026-10-31-SaneCppLibrariesUpdate
Summary: Welcome to the October 2026 update!<br> This month: C++ Day, an AsyncExecution experiment that helped strengthen Async, shorter CI jobs, and more Fil-C coverage.
TOC:    #section-0,October Updates
        #c-day-2026,C++ Day 2026
        #asyncexecution-experiment,AsyncExecution experiment
        #strengthening-async,Strengthening Async
        #reducing-ci-time,Reducing CI time
        #fil-c-and-fibers,Fil-C and Fibers
        #test-reliability-and-other-fixes,Test reliability and other fixes

# C++ Day 2026

On October 17 I presented **Old-School C++ for the Agentic Age: Lessons from Sane C++ Libraries** at
[C++ Day 2026 in Pavia](https://italiancpp.github.io/cppday26/). The talk covers cross-platform APIs, explicit
ownership and lifetimes, fast verification loops, and my experience developing with coding agents.

[![Opening slide of Old School C++ for the agentic age](/images/2026-10-31-SaneCppLibrariesUpdate/cpp-day-slide.png)](https://pagghiu.github.io/SaneCppLibraries/talks/pavia-2026/?lang=en)

The slides, including demos and bonus material about AsyncExecution, are available in
[English](https://pagghiu.github.io/SaneCppLibraries/talks/pavia-2026/?lang=en) and
[Italian](https://pagghiu.github.io/SaneCppLibraries/talks/pavia-2026/?lang=it).

# AsyncExecution experiment

This month I added [AsyncExecution](https://pagghiu.github.io/SaneCppLibraries/experimental/async-execution/), an
experimental sender/receiver layer built on [Async](https://pagghiu.github.io/SaneCppLibraries/libraries/async/).
It explores C++26 sender algorithms for composing timers, files, sockets, worker tasks, and cancellation using the
same event loop as [Await](https://pagghiu.github.io/SaneCppLibraries/libraries/await/) and
[AsyncFibers](https://pagghiu.github.io/SaneCppLibraries/libraries/async-fibers/).

![AsyncExecution, Await and AsyncFibers use the Async event loop](/images/2026-10-31-SaneCppLibrariesUpdate/async-layers.svg)

Ownership stays explicit: payloads live in caller-owned storage, and a scope can use a bounded set of typed slots for
operations. Requesting cancellation or reaching a timeout does not make borrowed buffers safe to reuse until the
outstanding work has completed its handoff.

The [code and examples](https://github.com/Pagghiu/SaneCppLibraries/tree/development/Extra/Experimental/AsyncExecution)
remain experimental and may change or disappear. CI tests the optional stdexec provider on macOS, Linux, and Windows;
this is an interoperability check, not a claim of native `std::execution` conformance.

Most of this month's Async strengthening came from edge cases discovered while developing AsyncExecution. Even if the
adapter stays experimental, building it has already been useful for the underlying library.

[AsyncExecution commit](https://github.com/Pagghiu/SaneCppLibraries/commit/c236acbd1) ·
[CI coverage](https://github.com/Pagghiu/SaneCppLibraries/commit/32784c491)

# Strengthening Async

Composing operations exposed difficult cases around partial transfers, cancellation, and callback lifetimes. The
resulting fixes make sure completions are delivered once, preserve observed progress, and finish bookkeeping before a
callback can destroy or reuse its request.

Windows vector writes now track completed bytes and avoid duplicate IOCP completions. File sends preserve progress at
EOF. Cancellation joins the completion path, wake-up callback storage survives delivery, and POSIX connect watchers
are removed before stopped completion. Datagram truncation is reported consistently, and io_uring initialization no
longer risks closing stdin.

These changes benefit users of Async itself, along with its coroutine and fiber adapters.

[Windows vector writes](https://github.com/Pagghiu/SaneCppLibraries/commit/cf675b9fd) ·
[Cancellation](https://github.com/Pagghiu/SaneCppLibraries/commit/546e81706) ·
[Callback lifetime](https://github.com/Pagghiu/SaneCppLibraries/commit/7426b03e0) ·
[Datagram truncation](https://github.com/Pagghiu/SaneCppLibraries/commit/8ba332b0a)

# Reducing CI time

The work since October 26 has focused on shorter feedback cycles. Windows runs core, auxiliary, and build-fixture jobs
in parallel and reuses compatible MSVC setup. POSIX runs isolated test groups after one build; macOS auxiliary work
also runs alongside the core builds. Fil-C reuses validated objects across test executables, and compiler and test
timing diagnostics help identify the remaining expensive work.

A unity-build option was tried and then reverted because hosted measurements did not show a consistent benefit.

For one comparison, I measured successful `development` pushes on October 25 (`32784c491`) and October 31
(`74ae1b413`). These are **individual job durations**, from job start to completion, excluding queue and prerequisite
waits:

![Longest Windows job: 9 minutes 2 seconds to 3 minutes 42 seconds. Longest POSIX job: 5 minutes 39 seconds to 3 minutes 22 seconds.](/images/2026-10-31-SaneCppLibrariesUpdate/ci-timings.svg)

| Measurement | October 25 | October 31 | Change |
| --- | ---: | ---: | ---: |
| Longest Windows job | 9m 02s | 3m 42s | 59% shorter |
| Longest POSIX job, including Fil-C | 5m 39s | 3m 22s | 40% shorter |
| Summed job time across both workflows | 53m 41s | 52m 34s | 2% lower |

The shorter jobs show the effect of dividing work; they are not the total pipeline wait, which also includes
prerequisites and queueing. Summed job time includes setup and warmup jobs and is not a billing estimate. These are
single runs, not averages, and caches and runner load vary. Documentation/coverage and the separate package-cache
workflow are excluded.

Source runs: [October 25 Windows](https://github.com/Pagghiu/SaneCppLibraries/actions/runs/40201002092),
[October 25 POSIX](https://github.com/Pagghiu/SaneCppLibraries/actions/runs/40201002038),
[October 31 Windows](https://github.com/Pagghiu/SaneCppLibraries/actions/runs/41186064937), and
[October 31 POSIX](https://github.com/Pagghiu/SaneCppLibraries/actions/runs/41186064931).

[POSIX test groups](https://github.com/Pagghiu/SaneCppLibraries/commit/593989b94) ·
[Fil-C object reuse](https://github.com/Pagghiu/SaneCppLibraries/commit/08766ce3b) ·
[macOS auxiliary jobs](https://github.com/Pagghiu/SaneCppLibraries/commit/8b23afbb9) ·
[Unity revert](https://github.com/Pagghiu/SaneCppLibraries/commit/b7c1ef120)

# Fil-C and Fibers

Fil-C coverage now includes HttpClient TLS and HTTP/2 transfers, Cryptography's Linux AF_ALG and OpenSSL paths, and
restored process and serial-port tests on native ARM.

[Fibers](https://pagghiu.github.io/SaneCppLibraries/libraries/fibers/) gained opt-in Fil-C scheduling and
AsyncFibers integration. That mode uses runtime-owned stacks and stays on the owning thread; worker pools, stealing,
and cross-thread execution are rejected. Native Fibers also gained GCC ARM64 context switching, sanitizer fixes, and
scheduler wake-up and quiescence fixes. Plugin can use matching Fil-C toolchains with explicit reload limits.

[Fil-C fibers](https://github.com/Pagghiu/SaneCppLibraries/commit/0d0b4dccd) ·
[GCC ARM64](https://github.com/Pagghiu/SaneCppLibraries/commit/01a2b27e2) ·
[Fil-C HTTP/2 and TLS](https://github.com/Pagghiu/SaneCppLibraries/commit/4557b4432)

# Test reliability and other fixes

Several flaky tests now synchronize explicitly: the WebSocket release test waits for connection, AsyncFibers tests
publish suspension before polling, and fiber auto-reset tests acknowledge each signal. Support-tool tests use separate
scratch directories, while timeouts provide better diagnostics.

Some failures exposed library bugs. [FileSystemWatcher](https://pagghiu.github.io/SaneCppLibraries/libraries/file-system-watcher/)
now drains pending Apple notification handoffs before refreshing watches. [Http](https://pagghiu.github.io/SaneCppLibraries/libraries/http/)
received keep-alive, close-policy, incremental-header, and callback-lifetime fixes.
[HttpClient](https://pagghiu.github.io/SaneCppLibraries/libraries/http-client/) rejects truncated Windows responses and
preserves body-stream errors. There were also fixes in
[Strings](https://pagghiu.github.io/SaneCppLibraries/libraries/strings/),
[Time](https://pagghiu.github.io/SaneCppLibraries/libraries/time/), and
[Plugin](https://pagghiu.github.io/SaneCppLibraries/libraries/plugin/).

Finally, the new [simplification skill](https://github.com/Pagghiu/SaneCppLibraries/tree/development/Skills/sane-cpp-simplify)
helps review repeated code and test setup while keeping behavioral coverage visible.

[FileSystemWatcher fix](https://github.com/Pagghiu/SaneCppLibraries/commit/0453b06a8) ·
[Http keep-alive](https://github.com/Pagghiu/SaneCppLibraries/commit/8e7453bbf) ·
[HttpClient errors](https://github.com/Pagghiu/SaneCppLibraries/commit/9dce49b47) ·
[WebSocket test](https://github.com/Pagghiu/SaneCppLibraries/commit/10b93ea9a)

See you next month!
