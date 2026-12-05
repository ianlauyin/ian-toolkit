# TODO cards

- The `PUT` replaces all the cards. A field that is not in `Lists` or `Card` is ignored.
- A card is one row. Its position is its index in its section.
- The replace sends the lists as one JSON param, and SQLite splits it into the rows.
