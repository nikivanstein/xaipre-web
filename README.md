# XAIPre website

Jekyll version of [xaipre.leidenuniv.nl](https://xaipre.leidenuniv.nl/), ready for GitHub Pages.

## Publish

In the repository go to **Settings > Pages**, choose **Deploy from a branch**, then pick the branch and `/ (root)`.
The site works both on `https://<user>.github.io/<repo>/` and on a custom domain.

## Run locally

```sh
bundle install
bundle exec jekyll serve
```

## Edit

| What | Where |
| --- | --- |
| News | `_posts/YYYY-MM-DD-title.md` |
| Team members | `_team/name.md` (`order` sets the position) |
| Publications | `_data/publications.yml` (newest first) |
| Work package progress | `_data/work_packages.yml` |
| Menu | `_data/navigation.yml` |
| External links in the footer | `_data/external_links.yml` |
| Contact details, newsletter | `_config.yml` |
| Home page text | `index.html` |

A new category or tag needs a small file in `category/` or `tag/`; copy an existing one.

### Images

Put the full-size file in `_originals/`, then run:

```sh
pip install pillow
python scripts/optimize_images.py
```

This writes WebP files in several sizes to `assets/img/`. Refer to an image by its file name without extension,
for example `image_name: sleipnir-deck` in a post, or `{% include img.html name="sleipnir-deck" alt="..." %}`.

### Newsletter

GitHub Pages cannot store sign-ups. Set `newsletter_action` in `_config.yml` to the form URL of your mailing list
provider. Until then the form opens an e-mail to the contact address.
