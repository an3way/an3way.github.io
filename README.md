# an3way.github.io

My personal site: **[an3way.github.io](https://an3way.github.io)**. It shows my projects in cyber security and software.

- **Plaintext** is shown as a short film of the real site.
- **Breach Checker** can be tried on the page. The browser makes the SHA-1 code of an invented password and marks the five characters that the tool would send. The page itself sends nothing.
- **EXIF Scrubber** shows real output for a test photo.

Plain HTML, CSS and JavaScript, without a framework or a build step. Fonts are part of the project, and a Content Security Policy blocks everything that comes from other sites. The film stops for people who prefer reduced motion.

To run it on your computer, use `python -m http.server` and open http://localhost:8000.

The fonts (Fraunces, Instrument Sans, Geist Mono) use the SIL Open Font License. Their texts are in `fonts/`.
