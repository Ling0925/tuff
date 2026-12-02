# Who is in a room

The faces and the names on a room's head — "4 people" past three — open a
list of them.

It was a statement with nothing behind it: a count, and no way to learn
which four without saying something and seeing who answered.

**Where it sits.** A room opened from the sidebar has a bar across the
whole sheet, the bar an open task has: the `#` and the name, then the faces
and the count, then find, how loud it is and its settings as round grey
buttons at the end, with the sheet's rule under it. The room's reading
column starts below. It was two lines inside the column, the name over the
people, and the second was a line of chrome for three faces. On a phone the
bar has room for the name alone, so the people keep their line under it.

**Inside a project it is the same head.** The tool's bar stays what every
tool's is — "Chat" and its round plus on the left, the channels on the
right — and the row under it is the head the room has from the sidebar:
the `#` and the name, the faces and the names, then find, what was shared,
how loud it is and its settings, four round grey buttons of 36 in that
order. It was a line of faces and "4 people" with three bare marks at its
end and the magnifier up on the tool's bar, so one room had two heads
depending on the door it was opened by (2 December 2026). The row is 36
high, held to the room's column and widening with it when a thread opens,
twelve above it and twelve under it; it is drawn before the room arrives
and a channel picked on the switcher changes it in place — the name and
the people give way, the buttons keep their place. Two things differ, on
purpose. The name is the channel's alone, `# launch`, as the switcher says
it, since the project is the screen it is on; the sidebar says
`# acme-rebrand-launch` because there nothing else does. And the `#`
stands level with "Chat" above it and the messages below, where the
sidebar's bar starts it eight in from its own edge; it has no rule under
it either — the sidebar's rule is the edge of a bar across the sheet, and
here the tool's bar is that edge. On a phone the switcher right above
already names the channel, so the row is the people and the four buttons;
past three people it says how many, which is what fits beside them.

## The list

- Each person: face with the presence dot, name ("· you" on your own row),
  and under it what they do in their own words — `actor.title` — or
  "Owner" when they have none and are one.
- The name opens their page (`/members/:actorId`); the bubble, shown on
  hover and to the keyboard, opens a direct conversation with them. Not on
  your own row.
- Ordered by name. Past eight people a field finds somebody by name or
  title, focused when the list opens.
- A popover over the room, not a screen: it is glanced at and shut.

## The data

`GET /api/conversations/:id/members` carries `title`, `presence` and `role`
beside the name and face, so the list draws from what the row already
loaded and opens with nothing to wait for. `docs/api.md`.
