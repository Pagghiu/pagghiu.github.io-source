Title: 3️⃣ Years of Sane C++ Libraries
Date: 2026-12-23
Category: SaneCppLibraries
Tags: c++, sane, libraries, anniversary
Image: 2026-12-23-SaneCpp3Year/article.svg
Slug: site/blog/2026-12-23-SaneCpp3Year
Summary: In January I wondered if I was writing the last monthly update. Ten monthly updates later, here we are. 😃
TOC:    #section-0,Three years
        #probably,Probably!
        #built-for-agents,Built for agents
        #why-c,Why C++?
        #one-prediction,One prediction

Three years ago today I [released Sane C++ Libraries as open source](/site/blog/2023-12-23-SaneCppLibrariesRelease.html).

I went back and read what I had written in [January](/site/blog/2026-01-31-SaneCppLibrariesUpdate.html).

> Probably this entire project is now totally useless and obsolete, but let's do one more monthly update (maybe the last?) !

I was only half joking.

This year pretty much the whole development of [Sane C++ Libraries](https://github.com/Pagghiu/SaneCppLibraries) moved over to coding agents. And I've spent quite a bit of time wondering if it still makes sense to work on this project at all.

I still don't have an answer.

I do, however, have a few more libraries. 🤭

## Probably!

From [last year's anniversary post](/site/blog/2025-12-23-SaneCpp2Year.html)…

> **No New Libraries (Probably!)**: I will try *not* to add any new libraries.

I made it through January.

In [February](/site/blog/2026-02-28-SaneCppLibrariesUpdate.html) I added `SerialPort`.

To be fair, I had also written that my top priority was going to be `Http`. So in [March](/site/blog/2026-03-31-SaneCppLibrariesUpdate.html) I worked on `Http` and, in the process, added another library, `HttpClient`. 😅

Then I got curious about how many different ways I could write essentially the same asynchronous program in C++.

![Await, AsyncFibers and the experimental AsyncExecution layer all use the same Async event loop.](/images/2026-10-31-SaneCppLibrariesUpdate/async-layers.svg)

With [Await](/site/blog/2026-05-31-SaneCppLibrariesUpdate.html) I can use C++20 coroutines. With [Fibers and AsyncFibers](/site/blog/2026-07-31-SaneCppLibrariesUpdate.html) I can suspend execution somewhere down the call stack of an ordinary C++ function. In [October](/site/blog/2026-10-31-SaneCppLibrariesUpdate.html) I also experimented with C++26 senders and receivers.

Would I have tried all three if I had an application to ship? I would probably have picked one and got on with the application.

Having the freedom to try all three is one of the things I like the most about working on this project.

Oh, and I forgot [Cryptography](/site/blog/2026-08-31-SaneCppLibrariesUpdate.html).

## Built for agents

When I started the project I wanted fast compile times because I don't particularly enjoy waiting for the compiler.

Now I have an agent editing a file on my Mac, compiling it and running tests on macOS, Linux and Windows, looking at the results, changing the file and doing it all over again. The Linux and Windows VMs mount the very same directory I'm working in.

I'm still the one waiting for the compiler. 😃

In [June](/site/blog/2026-06-30-SaneCppLibrariesUpdate.html) I put “built for Agents” on the website. I've been trying to make it as easy as possible for an agent to find the right library, see how to use it and check that what it wrote actually works.

Take something as simple as launching a process and capturing its standard output and standard error.

What do you do when the process exits? You may still have data to read from both pipes. What do you do when the buffer the caller gave you is full? If you stop reading, the child may end up blocked trying to write to you.

In [September](/site/blog/2026-09-30-SaneCppLibrariesUpdate.html) an agent's implementation passed all six functional test suites. One extra check found a child process that hadn't been reaped.

I can put all the things I've learnt about this in a [skill](https://github.com/Pagghiu/SaneCppLibraries/tree/development/Skills/sane-cpp-libraries) so the next agent knows what to look out for.

And then a new model comes out and I'm amazed, once again, at how much of this stuff it can figure out and build from scratch.

In fact, one of the [other skills](https://github.com/Pagghiu/SaneCppLibraries/tree/development/Skills/sane-cpp-style) I wrote explains how to write code in the style of Sane C++ Libraries without using Sane C++ Libraries at all.

So I'm also helping out with the obsolescence of my own project. 😂

## Why C++?

Suppose I need a very specific piece of software. I can describe what I need to an agent and have it build just that. Why would I spend time designing a general-purpose library in anticipation of a second application which, in my case, might never even exist?

This year I've been wondering if writing software for the sake of writing software, without a clear end use in mind, makes much sense anymore.

And I wonder how much longer we'll even care which programming language we use.

If an agent can translate a program from one language to another, and if we get to the point where it can formally verify that the result satisfies a specification, will I even look at the language it picked? Will programming languages eventually be something only AIs have an opinion about?

Which is quite funny considering that I introduced this project three years ago as my opinion on “How should C++ be written”™ that nobody had ever asked for.

And in October I went to Pavia to give a talk about it. 😊

[![Opening slide of my C++ Day 2026 talk in Pavia, Old School C++ for the agentic age.](/images/2026-10-31-SaneCppLibrariesUpdate/cpp-day-slide.png)](/SaneCppLibraries/talks/pavia-2026/?lang=en)

C++ is still my favourite programming language. It's given me a lot professionally, of course, but when I think about what it's given me on a personal level, I think of the people I've met through it.

Had I waited until I had a clear application in mind before releasing these libraries, what would I have talked about in Pavia?

## One prediction

In the [original announcement](/site/blog/2023-12-23-SaneCppLibrariesRelease.html#section-8) Linux support was on the roadmap. Last month I was [running the tests on NetBSD, FreeBSD and OpenBSD](/site/blog/2026-11-30-SaneCppLibrariesUpdate.html). I still find that pretty cool.

I don't know what I'll be doing with the libraries a year from now. I'll refrain from making any more predictions about the number of libraries.

But I did get one prediction right. I scrolled all the way down to the [conclusions of that first post](/site/blog/2023-12-23-SaneCppLibrariesRelease.html#section-10). The whole section was one line.

> It'll be fun! 😎

It has been. It still is.

Happy third birthday, Sane C++ Libraries! 🎂

See you soon! 👋🏼
