# Run by EiN at each setup of the module, as the administrator, after the games module's. Once, on
# an installation that kept Duke Nukem 3D's games in /groups/users/duke3d, a folder for each game:
# each folder holding a base GRP becomes a game in /archive/games by its own name, so its id, its
# players' saves and their favourites stay as they are; the packs fetched move to the module's data
# folder; and the folder goes, with what is left of the games' servers and fetches in it. Without
# that folder it does nothing.
old=/groups/users/duke3d
if [ -d "$old" ]; then
  for game in "$old"/*; do
    if [ -d "$game" ] && ls "$game" | grep -qi '^duke3d.*\.grp$'; then
      games-adopt duke3d "$game" "${game##*/}"
    fi
  done

  if [ -d "$old/.packs" ]; then
    mkdir -p /var/lib/games/duke3d/packs
    for pack in "$old"/.packs/*; do
      if [ -f "$pack" ]; then mv "$pack" /var/lib/games/duke3d/packs/; fi
    done
    # What stays is a pack's download that never finished.
    rm -r "$old/.packs"
  fi

  for left in "$old"/.servers "$old"/servers "$old"/.fetch-*; do
    if [ -e "$left" ]; then rm -r "$left"; fi
  done
  rmdir "$old"
fi
