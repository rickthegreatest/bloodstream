# Security

Found a security problem in Bloodstream? Please report it privately: open the
[Security tab](https://github.com/rickthegreatest/bloodstream/security) of this repository and choose
**Report a vulnerability**. Do not put the details in a public issue.

The newest release is the one that gets fixes.

What the game can touch: it opens a window, plays sound, and keeps what you have reached and the run you
left in two small files. It never goes online and starts no other programs. The only native calls are in
`src/mac.blood`.

In a browser it keeps the same two things in that browser, and sends nothing anywhere. What a page may ask
of the game is in `src/web.blood`; the page itself is in `docs`.
