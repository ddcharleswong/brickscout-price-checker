import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';
import { SiteHomeLink } from '@/components/site-home-link';
import { retirementTrackerHash, retirementTrackerLabel } from '../catalogue-config';
import { version } from '@/package.json';

const panelStyle = {
  background: 'var(--card)',
  border: '1px solid var(--line)',
  borderRadius: 'var(--radius-panel)',
  padding: 24,
  marginBottom: 16,
};

const bodyStyle = {
  color: 'var(--muted)',
  fontSize: 18,
  lineHeight: 1.65,
};

const sourceLinkStyle = {
  color: 'var(--blue)',
  fontWeight: 750,
  textDecoration: 'none',
};

const cherryBlossomPath = '/art/31218-japanese-cherry-blossom-landscape/';
const londonPath = '/architecture/21034-london/';
const sunflowersPath = '/art/31215-vincent-van-gogh-sunflowers/';
const birthdayPartyCakePath = '/seasonal/40815-birthday-party-cake/';
const iconsPath = '/category/icons/';
const speedchampionsPath = '/category/speedchampions/';
const buildableDoctorDoomPath = '/marvel/67021-buildable-doctor-doom/';
const marvelPath = '/category/marvel/';
const architecturePath = '/category/architecture/';
const ninjagoPath = '/category/ninjago/';
const technicPath = '/category/technic/';
const ideasPath = '/category/ideas/';
const pixiuPath = '/seasonal/80122-auspicious-pixiu-under-fortune-tree/';
const harryMeetsDobbyPath = '/harrypotter/76479-harry-meets-dobby/';
const tudorCornerPath = '/modularbuildings/10350-tudor-corner/';
const millenniumFalconPath = '/starwars/75192-millennium-falcon/';
const marioKartPath = '/supermario/72037-mario-kart-mario-standard-kart/';
const mayorManorPath = '/icons/11383-mayor-manor/';
const newHopePosterPath = '/starwars/75467-a-new-hope-movie-poster/';
const clockTowerPath = '/modularbuildings/11391-clock-tower/';
const marvelSkylinePath = '/marvel/67006-the-marvel-skyline/';
const sagradaFamiliaPath = '/architecture/21065-sagrada-familia/';
const arcadePinballPath = '/icons/11374-arcade-pinball-machine/';
const shenronPath = '/icons/11390-dragon-ball-shenron-goku/';
const projectHailMaryPath = '/icons/11389-project-hail-mary/';
const sandcrawlerPath = '/starwars/75453-offworld-sandcrawlertm-and-mudhorn/';
const derpyPath = '/kpopdemonhunters/72537-derpy-tiger-and-sussie-bird/';
const timeMachinePath = '/speedchampions/77256-time-machine-from-back-to-the-future/';
const tulipPath = '/botanicals/11501-tulip-bouquet/';
const sunflowerPath = '/botanicals/11502-sunflower-bouquet/';
const lovelyPlantsPath = '/botanicals/11518-lovely-plants/';
const monetPath = '/art/31220-claude-monet-bridge-over-a-pond-of-water-lilies/';
const batmanLogoPath = '/dc/76330-batman-logo/';
const messiPath = '/editions/43018-lionel-messi-celebration/';
const towerBridgePath = '/architecture/21067-tower-bridge/';
const tweetyPath = '/seasonal/40824-sweetheart-tweety-bird/';
const pokeBallPath = '/pokemon/72154-iconic-trainer-moments-poke-ball/';
const jokerPath = '/art/67012-the-joker-wall-art-comic-cover/';

export default function ChangelogPage() {
  const content = (
    <main className="shell price-changelog" style={{ paddingBlock: 42, maxWidth: 900 }}>
      <Link
        className="back"
        href="/"
        style={{ fontSize: 'var(--text-small)', marginBottom: 24 }}
      >
        ← Back to ZoeBrick
      </Link>

      <header style={{ marginBottom: 28 }}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            letterSpacing: '.12em',
            marginBottom: 8,
          }}
        >
          PRICE DATA UPDATES
        </p>
        <h1
          style={{
            color: 'var(--ink)',
            fontSize: 'clamp(34px, 6vw, 48px)',
            letterSpacing: '-.045em',
            lineHeight: 1.05,
            margin: 0,
          }}
        >
          Price changelog
        </h1>
        <p style={bodyStyle}>
          Dated price observations are shown with their market, seller, source
          link and availability evidence. They are snapshots, not a live feed;
          prices and stock can change after the recorded check date.
        </p>
        <p style={bodyStyle}>
          Carousell Hong Kong listings provide marketplace
          asking prices. Listings provide no completed-sale
          evidence or independent confirmation of current stock.
        </p>
      </header>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2027-01-02">2 January 2027</time> · v2.8.33</p>
        <h2>Hamleys UK and three Carousell Hong Kong shops</h2>
        <p style={bodyStyle}>
          馬拉糕 via Claude Code added fresh Muse scans for four shops left out of today’s earlier update (PR #162).
          At Hamleys, 50 offers were unchanged and two ended (60466 and 75437).
          On Carousell Hong Kong, we confirmed 1,815 asking prices across Brick Empire (509), BrickDeal (922)
          and toysdotcom (384). Asking prices changed on four sets at Brick Empire, one at BrickDeal and one at toysdotcom.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2027-01-02">2 January 2027</time> · v2.8.32</p>
        <h2>UK, Hong Kong and Taiwan price checks</h2>
        <p style={bodyStyle}>
          We confirmed 5,959 offers across nine shops. Prices changed on 14 sets at John Lewis
          and 44 at Coupang Taiwan. Four HobbyDigi offers and 20 Coupang Taiwan offers ended.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2027-01-02">2 January 2027</time> · v2.8.31</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The Entertainer UK marked Star Wars SMART Play set 75427 as out of stock (£100).
          Existing prices stayed the same, and no sets came back in stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2027-01-01">1 January 2027</time> · v2.8.28</p>
        <h2>Hamleys UK and three Carousell Hong Kong shops</h2>
        <p style={bodyStyle}>
          馬拉糕 via Codex added fresh Muse scans for four shops left out of today’s earlier update (PR #157).
          At Hamleys, three sets returned to stock, the Wednesday Backpack (76787) returned at £28
          and four offers ended. On Carousell Hong Kong, we confirmed 1,826 unchanged asking prices
          across Brick Empire (513), BrickDeal (928) and toysdotcom (385).
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2027-01-01">1 January 2027</time> · v2.8.27</p>
        <h2>New prices at John Lewis, Kidsland and Coupang Taiwan</h2>
        <p style={bodyStyle}>
          We updated 177 prices and 29 stock listings across the UK, Hong Kong and Taiwan.
          We also marked 23 offers as ended after they disappeared from the latest shop lists.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2027-01-01">1 January 2027</time> · v2.8.26</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The Entertainer UK added 68 sets that were not previously listed there.
          Existing prices stayed the same, and no sets went out of stock or came back in stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-31">31 December 2026</time> · v2.8.25</p>
        <h2>Price and stock checks in the UK, Hong Kong and Taiwan</h2>
        <p style={bodyStyle}>
          Prices changed at John Lewis, HobbyDigi, Kidsland, BidBuy4U and Coupang Taiwan.
          We also updated stock for 78 listings, including eight at Kidsland.
          On Carousell Hong Kong, Brick Empire had 507 unchanged asking prices and seven changes.
          BrickDeal had 924 unchanged prices and eight changes. All 387 checked prices at toysdotcom were unchanged.
        </p>
        <p style={bodyStyle}>
          Earlier Hamleys UK scans matched some prices to the wrong sets. We checked the set number
          and price on each of 55 product pages for this update. All 51 previously listed prices
          stayed the same. We added four offers, restored three and removed 11 missing from the full list.
          Six sets were out of stock. Product cards and Prices by market now link directly to all 55 products.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-31">31 December 2026</time> · v2.8.23</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          Two sets went out of stock at The Entertainer UK: 43292 Disney Moana Pua (£48)
          and 43294 Disney Rapunzel&apos;s Mini Tower (£18).
          Prices stayed the same and no sets came back in stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-30">30 December 2026</time> · v2.8.22</p>
        <h2>Four new Hamleys UK prices</h2>
        <p style={bodyStyle}>
          On 29 December, Hamleys had 10954 (£17.99), 60466 (£54.99), 76446 (£44.99)
          and 76340 (£29.99) in stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-30">30 December 2026</time> · v2.8.20</p>
        <h2>Price and stock checks in the UK, Hong Kong and Taiwan</h2>
        <p style={bodyStyle}>
          Prices changed at John Lewis, Smyths Toys and Coupang Taiwan. We also updated stock
          at John Lewis and BidBuy4U. LCSTW listed 71857 as sold out at NT$2,799.
          The HobbyDigi offers for 80121, 42231 and 42125 remain in price history only.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-30">30 December 2026</time> · v2.8.18</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          Two prices changed at The Entertainer UK: 72150 Pokemon Munchlax rose from £48 to £60,
          and 72151 Pokemon Eevee rose from £44 to £55.
          Set 75646 One Piece Garp&apos;s Marine Battleship (£120) went out of stock.
          Set 31163 Creator 3 in 1 Playful Cat (£20) came back in stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-29">29 December 2026</time> · v2.8.16</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          Three sets went out of stock at The Entertainer UK: 43031 Olivia Rodrigo&apos;s Dual Guitar (£93.50),
          77261 Ferrari 499P (£23.00) and 75411 Darth Maul Mech (£13.00).
          Prices stayed the same and no sets came back in stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-29">29 December 2026</time> · v2.8.15</p>
        <h2>Batch 10 galleries and English descriptions</h2>
        <p style={bodyStyle}>
          We added English descriptions and 432 images across 80 more sets, bringing the total to 748 sets with expanded pages.
          Sets 30420 and 42233 each have a single gallery image.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-29">29 December 2026</time> · v2.8.14</p>
        <h2>Prices and stock checked in the UK, Hong Kong and Taiwan</h2>
        <p style={bodyStyle}>
          We updated prices at John Lewis, HobbyDigi, Brick Empire, BidBuy4U and Coupang Taiwan.
          Offers that left the shops’ full listings remain in price history.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-28">28 December 2026</time> · v2.8.13</p>
        <h2>Amazon UK price for 40808</h2>
        <p style={bodyStyle}>
          The only new price is £5.49 from Amazon UK for 40808 Easter Bunny and Chick Egg Hunt.
          At Charles’s request, we removed the out-of-stock Joybuy UK listing for 76467.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-28">28 December 2026</time> · v2.8.12</p>
        <h2>Old LEGO prices removed from retired sets</h2>
        <p style={bodyStyle}>
          Retired sets no longer show LEGO’s old official UK price as if you could still buy them there.
          The amounts stay in the price history.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-28">28 December 2026</time> · v2.8.11</p>
        <h2>Daily price update</h2>
        <p style={bodyStyle}>
          Updated 182 prices and stock changes at Coupang Taiwan, John Lewis, BidBuy4U, LEGO Taiwan, Argos and Costco.
          More than 7,000 other prices were checked and have not changed.
          Offers that shops no longer list have ended and stay in the price history.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-28">28 December 2026</time> · v2.8.10</p>
        <h2>Batch 9 galleries and English descriptions</h2>
        <p style={bodyStyle}>
          We added English descriptions and 466 images across 80 more sets, bringing the total to 668 sets with expanded pages.
          Set 71054 has a single gallery image.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-28">28 December 2026</time> · v2.8.9</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 28 December check found no change to The Entertainer’s UK prices.
          3 sets went out of stock: 21066 Architecture New York City (£98.00), 43288 Disney Sally&apos;s Flowerpot (£36.00) and 76339 Marvel The Fantastic Four H.E.R.B.I.E. (£40.00).
          No sets came back in stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-27">27 December 2026</time> · v2.8.8</p>
        <h2>Updated exchange rates and Tower Bridge price reference</h2>
        <p style={bodyStyle}>
          The UK official price for retired <Link href="/creator/10214-tower-bridge/" style={sourceLinkStyle}>10214 Tower Bridge</Link> is now historical only.
          HobbyDigi’s Hong Kong price is unchanged. GBP equivalents use a single dated exchange-rate snapshot refreshed with daily price builds.
          We also verified 756 Argos product links against the recorded prices; shop and seller-profile links show an exact-set search instruction when direct links are unavailable.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-27">27 December 2026</time> · v2.8.6</p>
        <h2>Updated prices and direct shop links</h2>
        <p style={bodyStyle}>
          We refreshed UK, Hong Kong and Taiwan prices and added direct links to John Lewis and Carousell listings.
          Shop prices older than 30 days now appear only in price history. All official LEGO RRPs stay visible for reference, even for retired sets.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-27">27 December 2026</time> · v2.8.5</p>
        <h2>Batch 8 galleries and English descriptions</h2>
        <p style={bodyStyle}>
          We added English descriptions and 451 images across 80 more sets, bringing the total to 588 sets with expanded pages.
          Sets 30364, 30342 and 71053 each have a single image.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-27">27 December 2026</time> · v2.8.4</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 27 December check changed 1 of The Entertainer’s UK prices: 75440 went from £51.00 to £48.00.
          2 sets went out of stock: 11376 and 21067.
          4 sets came back in stock: 31389, 43294, 75411 and 77261.
          42679 is now listed at The Entertainer for £20.00.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-26">26 December 2026</time> · v2.8.2</p>
        <h2>A better way to pick the shop you are in</h2>
        <p style={bodyStyle}>
          Tap the little toy shop on the homepage, then choose a shop to see its best buys.
          We show the shop you chose last time first.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-26">26 December 2026</time> · v2.8.1</p>
        <h2>Ended Coupang offers no longer count as current</h2>
        <p style={bodyStyle}>
          When a Coupang price in Taiwan is no longer listed, we now stop showing it as a price you can buy at.
          It stays in the price history.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-26">26 December 2026</time> · v2.8.0</p>
        <h2>See the best buys at the shop you are in</h2>
        <p style={bodyStyle}>
          Tap a UK shop on the homepage to see the sets it sells for less than any other UK shop we track,
          biggest discount first.
        </p>
        <p style={bodyStyle}>
          There is also a new <Link href="/about/" style={sourceLinkStyle}>About us</Link> page, and a reminder on every page that the shop’s own price is the final one.
          Prices were updated on 26 December.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-25">25 December 2026</time> · v2.7.0</p>
        <h2>Compare prices in the UK, Hong Kong and Taiwan</h2>
        <p style={bodyStyle}>
          A new page shows where each set is cheapest, with every price also shown in pounds.
          Find it in the menu under “UK vs HK vs Taiwan”.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-25">25 December 2026</time> · v2.6.0</p>
        <h2>New pages for deals, new releases and retiring sets</h2>
        <p style={bodyStyle}>
          You can now see every current UK deal, every upcoming release and every set expected to retire,
          each on its own page. Find them on the homepage and in the footer.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-25">25 December 2026</time> · v2.5.0</p>
        <h2>Fresher price dates and better discount sorting</h2>
        <p style={bodyStyle}>
          Prices that we check again and find unchanged now show the date of the latest check.
          “Highest discount” now compares every UK shop we track with LEGO’s full price.
        </p>
        <p style={bodyStyle}>
          Sets now move to Retired in the Retirement Tracker once their Brickset exit date has passed.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-25">25 December 2026</time> · v2.4.99</p>
        <h2>Argos and HobbyDigi prices updated</h2>
        <p style={bodyStyle}>
          Argos now shows its full price only, without sale prices or coupon codes, so 158 Argos prices changed. Check Argos for current offers.
        </p>
        <p style={bodyStyle}>
          We also updated 528 HobbyDigi prices in Hong Kong.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-25">25 December 2026</time> · v2.4.98</p>
        <h2>Low to high prices on new releases</h2>
        <p style={bodyStyle}>
          Cards for sets that are not out yet now show the low to high price scale, with LEGO’s announced price in its place by amount.
          Set pages now always mark the lowest price as Cheapest, the same as the cards.
        </p>
        <p style={bodyStyle}>
          We also added 215 price and stock updates from 25 December, mostly from Coupang Taiwan and John Lewis.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-24">24 December 2026</time> · v2.4.97</p>
        <h2>Sunflowers price at Amazon UK</h2>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href={sunflowersPath}>Vincent van Gogh – Sunflowers (31215)</a> is now £114.99 at Amazon UK, down from £117.99.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-24">24 December 2026</time> · v2.4.96</p>
        <h2>Two more Amazon UK updates</h2>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href={cherryBlossomPath}>Japanese Cherry Blossom Landscape (31218)</a> is now £94.99 at Amazon UK, up from £70.99.
        </p>
        <p style={bodyStyle}>
          Amazon UK no longer shows a main price for <a style={sourceLinkStyle} href={londonPath}>London (21034)</a>,
          so we removed the £26.00 price from 27 November.
        </p>
        <p style={bodyStyle}>
          Older Amazon prices now sit in price order with the other shops instead of at the end of the list.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-24">24 December 2026</time> · v2.4.95</p>
        <h2>Amazon UK price updates</h2>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href={birthdayPartyCakePath}>Birthday Party Cake (40815)</a> is now £10.00 at Amazon UK, up from £9.99.
          {' '}<a style={sourceLinkStyle} href={mayorManorPath}>Mayor Manor (11383)</a> is still £60.00.
          Both, and <a style={sourceLinkStyle} href={timeMachinePath}>Time Machine from Back to the Future (77256)</a>, now link straight to the Amazon product.
        </p>
        <p style={bodyStyle}>
          Amazon UK no longer shows a main price for <a style={sourceLinkStyle} href={sandcrawlerPath}>Offworld Sandcrawler and Mudhorn (75453)</a>,
          so we removed the £115.00 price from 15 December.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-24">24 December 2026</time> · v2.4.94</p>
        <h2>Mario Kart Amazon UK price removed</h2>
        <p style={bodyStyle}>
          Amazon UK no longer shows a main price for <a style={sourceLinkStyle} href={marioKartPath}>Mario &amp; Standard Kart (72037)</a>,
          so we removed the £100.00 price from 17 December.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-24">24 December 2026</time> · v2.4.93</p>
        <h2>13 Amazon UK prices</h2>
        <ul style={bodyStyle}>
          <li><a style={sourceLinkStyle} href={derpyPath}>Derpy Tiger and Sussie Bird (72537)</a>: £39.99, down from £59.99</li>
          <li><a style={sourceLinkStyle} href={timeMachinePath}>Time Machine from Back to the Future (77256)</a>: £15.99, down from £22.99</li>
          <li><a style={sourceLinkStyle} href={tulipPath}>Tulip Bouquet (11501)</a>: £38.98, down from £54.99</li>
          <li><a style={sourceLinkStyle} href={sunflowerPath}>Sunflower Bouquet (11502)</a>: £35.99, down from £54.99</li>
          <li><a style={sourceLinkStyle} href={monetPath}>Claude Monet – Bridge over a Pond of Water Lilies (31220)</a>: £125, down from £179.99</li>
          <li><a style={sourceLinkStyle} href={batmanLogoPath}>Batman Logo (76330)</a>: £54.95, down from £69.99</li>
          <li><a style={sourceLinkStyle} href={messiPath}>Lionel Messi – Celebration (43018)</a>: £68.95 from an Amazon marketplace seller, down from £159.99</li>
          <li><a style={sourceLinkStyle} href={towerBridgePath}>Tower Bridge (21067)</a>: £190, down from £269.99</li>
          <li><a style={sourceLinkStyle} href={tweetyPath}>Sweetheart Tweety Bird (40824)</a>: £14.99, down from £29.99</li>
          <li><a style={sourceLinkStyle} href={pokeBallPath}>Iconic Trainer Moments Poké Ball (72154)</a>: £149.98, down from £229.99</li>
          <li><a style={sourceLinkStyle} href={lovelyPlantsPath}>Lovely Plants (11518)</a>: £17.99 to pre-order, released 1 January 2027</li>
          <li><a style={sourceLinkStyle} href={marvelSkylinePath}>The Marvel Skyline (67006)</a>: £82.99 to pre-order, down from £89.99, released 1 January 2027</li>
          <li><a style={sourceLinkStyle} href={jokerPath}>The Joker Wall Art Comic Cover (67012)</a>: £140.99 to pre-order, down from £149.99, released 1 January 2027</li>
        </ul>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-24">24 December 2026</time> · v2.4.86</p>
        <h2>More Hong Kong prices from Kidsland</h2>
        <p style={bodyStyle}>
          We added or updated prices for 1,283 sets from Kidsland, the LEGO Certified Store
          in Hong Kong. Sets it lists as sold out are marked.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-24">24 December 2026</time> · v2.4.83</p>
        <h2>More Taiwan prices and a UK update</h2>
        <p style={bodyStyle}>
          We added Coupang Taiwan prices, as listed by Yellow Brick DB, and many more prices
          from LEGO Authorized Store Taiwan (LCSTW). We also updated LEGO UK sale prices,
          John Lewis, Smyths Toys, Hamleys and Argos, and prices and stock from BidBuy4U.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-23">23 December 2026</time> · v2.4.77</p>
        <h2>Two shops removed</h2>
        <p style={bodyStyle}>
          We removed BuyMyBricks and Coolshop because each had a price for only one set.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-23">23 December 2026</time> · v2.4.75</p>
        <h2>UK, Hong Kong and Taiwan price update</h2>
        <p style={bodyStyle}>
          We added John Lewis prices and updated changed prices from Argos and Smyths Toys
          in the UK, HobbyDigi in Hong Kong and BidBuy4U in Taiwan.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-23">23 December 2026</time> · v2.4.73</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 23 December check changed none of The Entertainer’s UK prices.
          3 sets went out of stock: 21277, 72046 and 75398.
          1 set came back in stock: 21582.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-22">22 December 2026</time> · v2.4.72</p>
        <h2>UK, Hong Kong and Taiwan price update</h2>
        <p style={bodyStyle}>
          We updated prices from LEGO UK, Argos, Smyths Toys and Hamleys in the UK,
          HobbyDigi in Hong Kong and BidBuy4U in Taiwan. We also refreshed Hong Kong
          Carousell asking prices from BrickDeal and toysdotcom and added Brick Empire.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-22">22 December 2026</time> · v2.4.70</p>
        <h2>LEGO news</h2>
        <h3>New LEGO sets</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/brickset/status/2134806867704705439">Brickset</a> and <a style={sourceLinkStyle} href="https://x.com/tormentalous/status/2134871749787558226">@tormentalous</a> covered the official LEGO Marvel reveal of Mech Battle: Doctor Doom vs. Thor (67003).
          The Avengers: Doomsday set has about 237 pieces.
          {' '}<a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2135015008853467289">Brick Fanatics</a> reports that the set introduces the Latverian Witch minifigure and suggests it could be the first in a new series of minifigures over the coming years.
        </p>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/brickset/status/2135051324165103638">Brickset</a> took a look at the new LEGO Chinese Festival set <a style={sourceLinkStyle} href={pixiuPath}>Auspicious Pixiu Under Fortune Tree (80122)</a>.
        </p>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/hothbricks/status/2135052259855626386">Hoth Bricks</a> published a quick review of LEGO Harry Potter <a style={sourceLinkStyle} href={harryMeetsDobbyPath}>Harry Meets Dobby (76479)</a>.
        </p>
        <h3>Retiring soon</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2135051272868786343">Brick Fanatics</a> reports that <a style={sourceLinkStyle} href={tudorCornerPath}>Tudor Corner (10350)</a> is retiring a year early and compares how long modular buildings stay on shelves.
          See the <a style={sourceLinkStyle} href={`/${retirementTrackerHash}`}>{retirementTrackerLabel}</a>.
        </p>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2134964703335969142">Brick Fanatics</a> reports that the LEGO Star Wars <a style={sourceLinkStyle} href={millenniumFalconPath}>Millennium Falcon (75192)</a> is retiring after nine years on shelves.
        </p>
        <h3>Other LEGO news</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2135005137747775679">Brick Fanatics</a> highlighted new parts in the announced 2027 sets and hopes they reach Pick a Brick soon.
        </p>
        <p style={bodyStyle}>
          <strong>Spoiler warning.</strong> <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2135051806736568586">Brick Fanatics</a> analysed how closely the LEGO Avengers: Doomsday sets match the film.
        </p>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BricksFanz/status/2134982926550888658">BricksFanz</a> reports that Paladone previewed new LEGO water bottles and other merchandise.
        </p>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2134971236882989241">Brick Fanatics</a> looked back at six 2026 LEGO sets that differed from early rumours.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-22">22 December 2026</time> · v2.4.69</p>
        <h2>Smyths Toys and The Entertainer UK price update</h2>
        <p style={bodyStyle}>
          We checked 24 Smyths Toys prices. Set 42228 fell to £139.99 and 77261 rose to £19.99.
          The listings did not show stock levels.
          The Entertainer changed 21 prices, including a drop from £140 to £119 for 72306
          and a rise from £7.20 to £9 for 75436. Sets 10696, 31163, 31389, 76346 and 77243 went out of stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-20">20 December 2026</time> · v2.4.65</p>
        <h2>UK recommended retail prices for January 2027 releases</h2>
        <p style={bodyStyle}>
          We recorded 109 LEGO UK recommended retail prices from Brickset for
          January releases, including £34.99 for set 40995 and £24.99 for set 77280.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-20">20 December 2026</time> · v2.4.64</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 20 December check changed none of The Entertainer’s UK prices.
          9 sets went out of stock: 10479, 11505, 31387, 72168, 75446, 75451, 75454, 76335 and 77082.
          No sets came back in stock. 77243 is now listed at The Entertainer for £20.00.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-19">19 December 2026</time> · v2.4.63</p>
        <h2>Lower Costco UK warehouse prices for 9 sets</h2>
        <p style={bodyStyle}>
          The site owner photographed in-store price signs on 19 December.
          Prices include VAT and require Costco membership.
        </p>
        <p style={bodyStyle}>
          72051, 42231 and 72306 were £119.98 each. The other prices were
          £149.98 for 72154, £17.96 for 40806, £71.98 for 72160,
          £137.98 for 11386, £77.98 for 21370 and £95.96 for 72050.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-19">19 December 2026</time> · v2.4.60</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 19 December check changed none of The Entertainer’s UK prices.
          7 sets went out of stock: 11212, 21584, 40807, 43016, 43029, 71857 and 76336.
          5 sets came back in stock: 10479, 21277, 31376, 31389 and 42676.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-18">18 December 2026</time> · v2.4.58</p>
        <h2>UK offers and LEGO news</h2>
        <h3>UK offers</h3>
        <p style={bodyStyle}>
          Amazon UK had <a style={sourceLinkStyle} href={mayorManorPath}>Mayor Manor (11383)</a> in stock for £60.00 when checked on 18 December 2026.
          Sold and shipped by Amazon, it reached a new record low at 40% off the £99.99 RRP.
          {' '}<a style={sourceLinkStyle} href="https://www.brickfanatics.com/lego-mayor-manor-new-record-low-price-40-discount">Brick Fanatics</a> shared the deal <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133980209950904331">on X</a>.
        </p>
        <p style={bodyStyle}>
          LEGO has revealed Year of the Goat (50028), a 168-piece gift with purchase that completes the 12-animal LEGO Chinese Zodiac collection.
          The qualifying spend is £65 / €70 / $70 or more. Sources differ on the start date.
          {' '}<a style={sourceLinkStyle} href="https://brickset.com/article/137225/lego-50028-year-of-the-goat-revealed">Brickset</a> and <a style={sourceLinkStyle} href="https://x.com/lgmbricks/status/2133799922398887998">lgmbricks</a> report 23 December 2026,
          while <a style={sourceLinkStyle} href="https://jaysbrickblog.com/news/lego-50028-year-of-the-goat-is-the-final-set-in-the-chinese-zodiac-gwp-collection/">Jay’s Brick Blog</a> reports 26 December while stocks last.
          LEGO has given no end date. See <a style={sourceLinkStyle} href="https://x.com/brickset/status/2133714025196507229">Brickset’s reveal on X</a>.
        </p>
        <h3>New LEGO sets</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133984567803396325">Brick Fanatics</a> lists dozens of <a style={sourceLinkStyle} href="https://www.brickfanatics.com/every-new-lego-set-confirmed-launch-january-2027">sets confirmed for January 2027</a>,
          including Botanicals, Marvel and the first Star Wars 50th-anniversary sets. Its picks include
          {' '}<a style={sourceLinkStyle} href={newHopePosterPath}>A New Hope Movie Poster (75467)</a>, <a style={sourceLinkStyle} href={clockTowerPath}>Clock Tower (11391)</a> and <a style={sourceLinkStyle} href={marvelSkylinePath}>The Marvel Skyline (67006)</a>.
        </p>
        <p style={bodyStyle}>
          In <a style={sourceLinkStyle} href="https://brickset.com/article/136795/review-71889-earth-mech-battle-unit">NINJAGO Earth Mech Battle Unit (71889)</a>, one mech drives a larger mech that can turn into a mobile turret.
          {' '}<a style={sourceLinkStyle} href="https://x.com/brickset/status/2133973210492268865">Brickset</a> praised the minifigures, especially the Oni Imperator, and lists 733 pieces and a UK RRP of £59.99.
        </p>
        <h3>LEGO Ideas</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133964108881969179">Brick Fanatics</a> reports that <a style={sourceLinkStyle} href="https://www.brickfanatics.com/linkin-park-album-autumnal-treehouse-lego-ideas">two fan projects</a> have joined the third LEGO Ideas review of 2026.
          Zihnisinir_61 designed “METEORA Album Cover From LINKIN PARK” and ArchGian7 created “The Beaver’s Refuge”, a 1,994-piece autumnal treehouse.
          Both are LEGO Ideas fan projects, not official sets. The review closes on 4 January.
        </p>
        <p style={bodyStyle}>
          LEGO Ideas has revealed the <a style={sourceLinkStyle} href="https://x.com/gurucollects/status/2133951169144000518">15 finalists</a> in Hope Assembles, its first Star Wars × Marvel mashup challenge celebrating the 50th anniversary of Star Wars.
          Fans can <a style={sourceLinkStyle} href="https://ideas.lego.com/blog/a76a998d-7b32-4a58-8623-ec78e3450270">vote on LEGO Ideas</a> until 4 January 2027. The winning designs could become official sets.
        </p>
        <h3>Other LEGO news</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BricksFanz/status/2133875348333060424">BricksFanz</a> reports that the second phase of Avengers: Doomsday has arrived in <a style={sourceLinkStyle} href="https://bricksfanz.com/take-on-doom-in-lego-fortnite/">LEGO Fortnite</a>.
          Players use Fluxstone to build four shield jammers, bring down the shield around Doom’s castle and take on Doctor Doom.
          Completing Doom Quests unlocks Doom-themed decor.
        </p>
        <p style={bodyStyle}>
          Ethan Dewhurst (dewbricks) spent <a style={sourceLinkStyle} href="https://www.brickfanatics.com/lego-26-hours-building-biggest-set-sagrada-familia">nearly 26 hours</a> building <a style={sourceLinkStyle} href={sagradaFamiliaPath}>Sagrada Família (21065)</a>
          outside the real Sagrada Família for his LEGO on Location series. At 12,060 pieces, it is the biggest LEGO set by piece count.
          {' '}<a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133967636228653539">Brick Fanatics shared the build on X</a>.
        </p>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133964143925366893">Brick Fanatics</a> picked <a style={sourceLinkStyle} href="https://www.brickfanatics.com/six-lego-sets-much-better-than-their-rumours-2026">six 2026 releases that beat expectations</a> after early rumours.
          Its picks were <a style={sourceLinkStyle} href={arcadePinballPath}>Arcade Pinball Machine (11374)</a>, the LEGO Editions Olivia Rodrigo range,
          {' '}<a style={sourceLinkStyle} href={shenronPath}>Dragon Ball: Shenron &amp; Goku (11390)</a>, <a style={sourceLinkStyle} href={projectHailMaryPath}>Project Hail Mary (11389)</a>,
          {' '}<a style={sourceLinkStyle} href={sandcrawlerPath}>Offworld Sandcrawler and Mudhorn (75453)</a> and <a style={sourceLinkStyle} href={sagradaFamiliaPath}>Sagrada Família (21065)</a>.
        </p>
        <h3>Unconfirmed reports</h3>
        <ul style={bodyStyle}>
          <li><strong>Unconfirmed rumour — 2027 sets.</strong> <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133864189638623429">Brick Fanatics</a> cites Instagram sources in its
            {' '}<a style={sourceLinkStyle} href="https://www.brickfanatics.com/first-rumours-of-multiple-lego-2027-sets-emerge-star-wars-marvel-icons-and-">first reports of possible 2027 sets</a> across Star Wars, Marvel, Icons, Harry Potter, City, Minecraft, Technic and more.</li>
        </ul>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-18">18 December 2026</time> · v2.4.57</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 18 December check changed none of The Entertainer’s UK prices.
          13 sets went out of stock: 10479, 11221, 21582, 40809, 42218, 42219, 42676, 43286, 43303, 60509, 75438, 75447 and 76462.
          One set came back in stock: 21584.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-17">17 December 2026</time> · v2.4.56</p>
        <h2>UK offers and LEGO news</h2>
        <h3>UK offers</h3>
        <p style={bodyStyle}>
          Amazon UK listed <a style={sourceLinkStyle} href={marioKartPath}>Mario &amp; Standard Kart (72037)</a> at £100.00
          on 17 December, £50 off the £149.99 RRP.
          {' '}<a style={sourceLinkStyle} href="https://www.brickfanatics.com/lego-mario-standard-kart-third-cheaper-amazon-uk">Brick Fanatics</a> also
          shared the deal <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133532947340754997">on X</a>.
        </p>
        <p style={bodyStyle}>
          LEGO.com UK is giving away Winter Gazebo (40778) with purchases over £135 from 17 to 24 December 2026, while supplies last.
          See <a style={sourceLinkStyle} href="https://www.brickfanatics.com/lego-final-freebies-christmas-2026">Brick Fanatics</a> and
          {' '}<a style={sourceLinkStyle} href="https://www.toysnbricks.com/lego-harry-potter-borgin-and-burkes-floo-network-gwp-us-canada-and-winter-gazebo-gwp-uk-now-live-december-17-24-2026/">Toys N Bricks</a>
          {' '}for the <a style={sourceLinkStyle} href="https://x.com/ToysNBricks/status/2133471965176553902">UK offer</a>.
          {' '}<a style={sourceLinkStyle} href="https://x.com/hothbricks/status/2133354097805832384">Hoth Bricks</a> reported a €150 threshold in France.
        </p>
        <h3>LEGO Star Wars</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/lgmbricks/status/2133620642737996094">lgmbricks</a> shared unconfirmed 2027 concept art showing a
          “Concept Art Darth Vader Minifigure”. No set has been announced for the design.
        </p>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/brickset/status/2133614955878310162">Brickset</a> reports that the long-awaited Crab Droid
          has arrived as a build in the latest LEGO Star Wars magazine. Read
          {' '}<a style={sourceLinkStyle} href="https://brickset.com/article/137211/review-l0002242-crab-droid">Brickset’s review</a>.
        </p>
        <h3>LEGO Ideas milestones</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://x.com/BrickFanatics/status/2133581078392610871">Brick Fanatics</a> reports that projects based on
          How I Met Your Mother and Google Chrome’s T-Rex game reached their latest LEGO Ideas milestones.
          Both could become official sets, but neither has been confirmed.
        </p>
        <h3>Unconfirmed reports</h3>
        <ul style={bodyStyle}>
          <li><strong>Unconfirmed rumour — NINJAGO.</strong> <a style={sourceLinkStyle} href="https://x.com/lgmbricks/status/2133618750125400369">lgmbricks</a> described
            unannounced sets 71884, 71890 and 71898 as non-Smart Play sets and raised the possibility of cancellation, though the poster thought it unlikely.</li>
          <li><strong>Unconfirmed rumour — “chili”.</strong> <a style={sourceLinkStyle} href="https://x.com/lgmbricks/status/2133614820393984199">lgmbricks</a> linked
            set number 77153 to a theme codenamed “chili”. The contents, piece count, release date and intended audience remain unverified.</li>
          <li><strong>Unconfirmed rumour — LEGO Icons The Lord of the Rings.</strong> <a style={sourceLinkStyle} href="https://x.com/lgmbricks/status/2133623347984597295">lgmbricks</a> suggested
            a Prancing Pony Tavern with 2,000+ pieces for US$200. The post mentions horses and minifigures of Peter Jackson, Ringwraiths and Strider.
            There is no official set number yet.</li>
        </ul>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-17">17 December 2026</time> · v2.4.55</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 17 December check changed 38 of The Entertainer’s UK prices.
          19 sets went out of stock: 10344, 10357, 11380, 21277, 21583, 31389, 42223, 42224, 43013, 43294, 60492, 60508, 71847, 75437, 75449, 75687, 76469, 77261 and 77263.
          One set came back in stock: 77259.
          6 sets appeared from The Entertainer for the first time: 11221, 42681, 43029, 43288, 72306 and 76336.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-16">16 December 2026</time> · v2.4.54</p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The 16 December check changed 41 of The Entertainer’s UK prices.
          Nine sets went out of stock: 10344, 21277, 21583, 60492, 71847, 75437, 75687, 76469 and 77263.
          Ten sets came back in stock: 10479, 40809, 42218, 42676, 43286, 43303, 60509, 75447, 76462 and 77259.
          Three sets appeared from The Entertainer for the first time: 21582, 42681 and 76336.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-15">15 December 2026</time> · v2.4.53</p>
        <h2>UK offers and LEGO news</h2>
        <h3>LEGO.com UK offers ending 16 December 2026</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href="https://www.brickfanatics.com/forget-rare-savings-lego-exclusive-festive-gift">Brick Fanatics</a> reported
          a free Festive Gingerbread Lantern (40904) with orders of £70 or more.
          Code <strong>SAVEMORE26</strong> gave shoppers £30 off orders of £200 or more and £50 off orders of £300 or more.
          Both offers end on 16 December 2026.
        </p>
        <h3>Amazon UK prices checked on 15 December</h3>
        <p style={bodyStyle}>
          <a style={sourceLinkStyle} href={birthdayPartyCakePath}>Birthday Party Cake (40815)</a> was £9.99 (RRP £12.99),
          as shared by <a style={sourceLinkStyle} href="https://x.com/BricksDealsUK/status/2132790057631105470">BricksDealsUK (#ad)</a>.
          {' '}<a style={sourceLinkStyle} href={sandcrawlerPath}>Offworld Sandcrawler and Mudhorn (75453)</a> was £115.00
          (RRP £179.99), as reported by <a style={sourceLinkStyle} href="https://www.brickfanatics.com/lego-star-wars-sandcrawler-nearly-most-affordable">Brick Fanatics</a>.
        </p>
        <h3>Star Wars x Marvel: Hope Assembles</h3>
        <p style={bodyStyle}>
          The <a style={sourceLinkStyle} href={ideasPath}>LEGO Ideas</a> review board selected 15 designs for the open fan vote,
          five each in Character Fusion, Vehicle Fusion and Scene Fusion.
          {' '}<a style={sourceLinkStyle} href="https://www.brickfanatics.com/lego-ideas-star-wars-marvel-crossover-fan-vote">Brick Fanatics</a> says
          the winners will be announced on 5 April.
        </p>
        <h3>Which LEGO themes improved most?</h3>
        <p style={bodyStyle}>
          Comparing 2026 with 2025, <a style={sourceLinkStyle} href="https://www.brickfanatics.com/lego-most-improved-themes-2025-to-2026-why-picked">Brick Fanatics</a> picked
          six themes that made the biggest strides. Explore <a style={sourceLinkStyle} href={architecturePath}>Architecture</a>, <a style={sourceLinkStyle} href={iconsPath}>Icons</a>,
          {' '}<a style={sourceLinkStyle} href={marvelPath}>Marvel</a>, <a style={sourceLinkStyle} href={ninjagoPath}>NINJAGO</a>, <a style={sourceLinkStyle} href={speedchampionsPath}>Speed Champions</a> and <a style={sourceLinkStyle} href={technicPath}>Technic</a>.
        </p>
        <h3>Matching 3D prints to LEGO colours</h3>
        <p style={bodyStyle}>
          Brickset updated its <a style={sourceLinkStyle} href="https://brickset.com/article/137090/matching-3d-printing-filaments-to-lego-colours">filament colour chart</a> to
          help builders find 3D-printing filaments that match LEGO colours.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-14">14 December 2026</time> · v2.4.52</p>
        <h2>Weekly price update</h2>
        <p style={bodyStyle}>
          We recorded 958 new BidBuy4U price observations in Taiwan. Six prices changed in TWD.
          Sets 43018, 40516 and 72306 fell to NT$5,100, NT$1,080 and NT$4,800 respectively.
          Sets 21356, 40619 and 40797 rose to NT$9,440, NT$630 and NT$405 respectively.
        </p>
        <p style={bodyStyle}>
          LEGO UK and HobbyDigi blocked the checks, so their previously recorded prices remain in place.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-14">14 December 2026</time> · v2.4.51</p>
        <h2>The Entertainer stock refresh</h2>
        <p style={bodyStyle}>
          The Entertainer’s UK price amounts held steady. Sets 10472, 40811, 40822,
          43303 and 60509 went out of stock. The Entertainer’s feed no longer listed 76337,
          so it is marked out of stock at its last recorded price of £10.40.
          Sets 42238, 75411, 75425 and 76348 remained out of stock, and 75449 remained
          in stock at £14.40.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-13">13 December 2026</time> · v2.4.50</p>
        <h2>The Entertainer stock refresh</h2>
        <p style={bodyStyle}>
          The Entertainer’s UK prices did not change in the 13 December check. Four sets went out of stock:
          42238, 75411, 75425 and 76348. One set came back in stock: 75449 at £14.40.
          Set 76337 was listed by The Entertainer for the first time, in stock at £10.40.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-12">12 December 2026</time> · v2.4.49</p>
        <h2>Set pages are easier to read</h2>
        <p style={bodyStyle}>
          The exchange-rate note now sits at the bottom of each price comparison page,
          linked from Prices by market. Rich set pages have more space between sections
          and show product videos alongside community reviews and posts.
        </p>
        <p style={bodyStyle}>By 馬拉糕 / Codex on 12 December 2026. PR link pending.</p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-12">12 December 2026</time> · v2.4.48</p>
        <h2>Richer pages for ten LEGO sets</h2>
        <p style={bodyStyle}>
          Ten set pages now have photo galleries, overviews, buying highlights and FAQs, plus
          videos and community posts where available. We also updated their UK price-comparison
          titles and search metadata. These pages previously had one small photo and around
          20 words of copy. The pilot aims to improve search indexing and give buyers more
          to explore when comparing deals.
        </p>
        <p style={bodyStyle}>By 馬拉糕 / 蛋撻 (copy) / Codex on 2026-12-12. PR link pending.</p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-12">12 December 2026</time></p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          Three Entertainer UK prices changed in the 12 December check: 11217 fell from £60.00 to £45.00,
          43280 from £18.00 to £13.50, and 43290 from £55.00 to £41.00. Six sets went out of stock:
          21584, 40806, 75447, 76334, 77253 and 77259. One set came back in stock: 60509.
          Set 75411 was listed by The Entertainer for the first time, in stock at £13.00.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-11">11 December 2026</time></p>
        <h2>The Entertainer stock refresh</h2>
        <p style={bodyStyle}>
          The Entertainer’s UK prices did not change in the 11 December check. Six sets went out of stock:
          10478, 40812, 42676, 71846, 76352 and 77254. Three sets came back in stock:
          42219, 76334 and 76348.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-10">10 December 2026</time></p>
        <h2>The Entertainer price and stock refresh</h2>
        <p style={bodyStyle}>
          The Entertainer’s UK price for LEGO 75438 fell from £30.00 to £29.50 and the set was in stock
          at the time of the check. Nine sets were newly recorded in stock and 19 went out of stock.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-09">9 December 2026</time></p>
        <h2>UK retailer price refresh</h2>
        <p style={bodyStyle}>
          Added 842 LEGO UK, 58 Costco UK and one BuyMyBricks price to set pages and catalogue cards.
          We used an existing LEGO UK product link where the CSV lacked a valid one.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-08">8 December 2026</time></p>
        <h2>UK retailer prices for London (21034)</h2>
        <p style={bodyStyle}>
          Added dated prices from John Lewis, Coolshop, LEGO UK, Smyths Toys and Hamleys
          for <Link href="/architecture/21034-london/">London (21034)</Link>.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-08">8 December 2026</time></p>
        <h2>LEGO Almond Blossom and French Bulldog Puppy announced</h2>
        <p style={bodyStyle}>
          Vincent van Gogh – Almond Blossom (31222) joins LEGO Art on 1 January 2027 with 2,903 pieces
          and an announced UK RRP of £189.99. It includes three wall-art panels and a decorative box
          with letter excerpts.{' '}
          <a style={sourceLinkStyle} href="https://x.com/tormentalous/status/2130226302020157920">@tormentalous post</a>
          {' · '}
          <a style={sourceLinkStyle} href="https://x.com/lgmbricks/status/2130283430864658579">@lgmbricks post</a>
          {' · '}
          <a style={sourceLinkStyle} href="https://x.com/lgmbricks/status/2130280956804104657">Another @lgmbricks post</a>
        </p>
        <p style={bodyStyle}>
          French Bulldog Puppy (11394) joins LEGO Icons on 1 January 2027 with 1,417 pieces,
          an age rating of 18+, and an announced UK RRP of £119.99. Its head and ears are posable.{' '}
          <a style={sourceLinkStyle} href="https://x.com/brickset/status/2130301669447454728">Brickset post</a>
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-08">8 December 2026</time></p>
        <h2>The Entertainer stock updates</h2>
        <p style={bodyStyle}>
          ZoeBrick keeps the last recorded price for sets that are no longer available
          from The Entertainer and labels those offers “Out of stock”.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-08">8 December 2026</time></p>
        <h2>The Entertainer UK prices</h2>
        <p style={bodyStyle}>
          The Entertainer joins ZoeBrick as a UK price source with in-stock prices for 230 sets,
          including 15 new Pokémon and Star Wars sets in the catalogue.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-07">7 December 2026</time></p>
        <h2>LEGO Clock Tower announced</h2>
        <p style={bodyStyle}>
          Clock Tower (11391) joins Modular Buildings on 1 January 2027 with 3,264 pieces and an age rating of 18+.
          The Official RRP (announced) is £219.99 in the UK.{' '}
          <a style={sourceLinkStyle} href="https://brickset.com/sets/11391-1">Brickset set page</a>
          {' · '}
          <a style={sourceLinkStyle} href="https://brickset.com/article/136931/2027-lego-modular-building-announced-11391-clock-tower">Brickset announcement</a>
          {' · '}
          <a style={sourceLinkStyle} href="https://x.com/brickset/status/2129940116521263524">Brickset post</a>
        </p>
        <h3>Unconfirmed reports</h3>
        <ul style={bodyStyle}>
          <li>
            Marvel’s buildable Doctor Doom (67021) was reported for March 2027.{' '}
            <a href={buildableDoctorDoomPath}>Unconfirmed watch entry</a>
            {' · '}
            <a href="https://x.com/lgmbricks/status/2129996091139506530">@lgmbricks report</a>
          </li>
          <li>
            Marvel’s Strange Supreme Sanctum was the subject of a 2027 minifigure report.{' '}
            <a href="https://x.com/lgmbricks/status/2129994343222001883">@lgmbricks report</a>
          </li>
          <li>
            A large Disney Frozen Arendelle Castle was reported for 2027, with minifigures and an exclusive gift with purchase at launch.{' '}
            <a href="https://x.com/BrickTapNews/status/2129998740069228855">@BrickTapNews report</a>
          </li>
          <li>
            Details were reported for the Sewing Machine and Amsterdam Canal, both described as 2027 LEGO Ideas sets.{' '}
            <a href="https://x.com/BrickTapNews/status/2129998153151828379">@BrickTapNews report</a>
          </li>
        </ul>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-02">2 December 2026</time></p>
        <h2>UK list prices for 68 older LEGO Advent Calendars</h2>
        <p style={bodyStyle}>
          Catalogue cards and set pages show the original UK RRPs recorded by Brickset.
          The 2016 Friends Advent Calendar (41131) also has a £45.99 BuyMyBricks asking price
          for a sealed retired set listed in stock on 2 December.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-02">2 December 2026</time></p>
        <h2>UK list prices for 45 January LEGO releases</h2>
        <p style={bodyStyle}>
          Brickset recorded these UK RRPs for sets launching on 1 January 2027, including{' '}
          <a style={sourceLinkStyle} href="https://brickset.com/sets/40976-1">Prosperity Lion (40976), £26.99</a>,{' '}
          <a style={sourceLinkStyle} href="https://brickset.com/sets/67006-1">The Marvel Skyline (67006), £89.99</a>,{' '}
          <a style={sourceLinkStyle} href="https://brickset.com/sets/71888-1">Ivo’s Ninja Dojo (71888), £249.99</a>, and{' '}
          <a style={sourceLinkStyle} href="https://brickset.com/sets/75480-1">Duel on Bespin (75480), £69.99</a>.
          Each verified RRP is shown on its catalogue card and set page.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-12-02">2 December 2026</time></p>
        <h2>LEGO Minifigures Series 30 announced</h2>
        <p style={bodyStyle}>
          Set 71054 launches on 1 January 2027. Each blind box contains one of 12 collectible minifigures.
          The Official RRP (announced) is £3.49 in the UK, $4.99 in the US and €3.99 in euro markets per box.
          We checked the prices on 2 December 2026, when the LEGO shop page was still unpublished.{' '}
          <a style={sourceLinkStyle} href="https://brickset.com/sets/71054-0">Brickset random-pack listing</a>
          {' · '}
          <a style={sourceLinkStyle} href="https://brickset.com/article/136765/lego-collectable-minifigures-series-30-revealed!">Brickset reveal</a>
        </p>
        <p style={bodyStyle}>
          The set page now shows all 12 minifigures using official press renders and the figure names published by Brickset.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-11-29">29 November 2026</time></p>
        <h2>LEGO UK Black Friday sale runs through Cyber Monday</h2>
        <p style={bodyStyle}>The recorded LEGO UK Black Friday sale ran through 30 November inclusive, while stocks lasted. The sale prices remain in price history and were removed from current price listings from 1 December. <a href="https://www.lego.com/en-gb/black-friday-deals">Official LEGO UK Black Friday terms</a></p>
        <ul style={bodyStyle}>
          <li>10294 Titanic £501.49 (RRP £589.99), 21330 Home Alone £233.99 (RRP £259.99), 10356 Star Trek U.S.S. Enterprise NCC-1701-D £279.99 (RRP £349.99), and 21369 The X-Files £143.99 (RRP £179.99).</li>
          <li>40875 Up-Scaled Mrs. Claus Minifigure, 40806 Gingerbread AT-AT Walker, and 40820 Up-Scaled Santa Minifigure were each £43.99 (RRP £54.99).</li>
          <li>40865 Buddy the Elf £27.99 (RRP £34.99) and 40743 Christmas Table Decoration £27.99 (RRP £39.99).</li>
        </ul>
        <p style={bodyStyle}>Other Christmas sets checked, including Holiday House and Christmas Stocking, had no official sale price listed.</p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-11-29">29 November 2026</time></p>
        <h2>UK Black Friday deals and upcoming set watch</h2>
        <ul style={bodyStyle}>
          <li>LEGO UK wave three added 40868 Up-Scaled Red Minifigure at £59.49 and 76419 Hogwarts Castle and Grounds at £127.49. LEGO UK sale terms ran through 30 November. <a href="https://www.brickfanatics.com/lego-black-friday-wave-three-pokemon-minifigure">Brick Fanatics</a></li>
          <li>The existing 28 November observation for 10352 Krusty Burger remains £143.99. The Brick Fan reported a 20–30% UK/EU discount range on 29 November for 10352 and 75192 Millennium Falcon. The report gave no exact price for 75192. <a href="https://www.thebrickfan.com/last-day-for-lego-black-friday-2026-deals-more-4x-sets-added/">The Brick Fan</a></li>
          <li>Disney Store UK prices with EXTRA20 applied were £35.99 for 75405, £95.99 for 75389, £35.99 for 75406, £35.99 for 75402 and £56.99 for 75416. The free It’s a Small World Holiday pin could be added in the basket on spends of £60 or more. <a href="https://www.brickfanatics.com/disney-store-extra-20-off-free-gift-black-friday">Brick Fanatics</a></li>
          <li>Amazon UK’s first reported discount on 11379 Bookshop: Book Nook was £108. The Disney Store and Amazon reports gave no end date. ZoeBrick displayed these prices through 30 November. From 1 December, the Amazon UK observation remains in the set’s price history and the current UK row shows the existing LEGO UK RRP. <a href="https://www.brickfanatics.com/lego-bookshop-book-nook-finally-discounted-amazon">Brick Fanatics</a></li>
          <li>The Brick Fan reported that the 40918 Winter Snow Globe ($170 qualifying purchase) and 40914 Retro Jukebox ($250) were still available through 29 November while supplies lasted and stacked at $250. The existing Brickset UK thresholds are £155 and £225. <a href="https://www.thebrickfan.com/last-day-for-lego-black-friday-2026-deals-more-4x-sets-added/">The Brick Fan</a></li>
          <li>Added two Unconfirmed watch entries from posts dated 29 November, <a href="https://x.com/lgmbricks/status/2126995218314498510">75480 Duel on Bespin</a> and <a href="https://x.com/lgmbricks/status/2126992223929512173">72365 Frieza’s Spaceship</a>. Neither has a comparable UK price.</li>
        </ul>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-11-21">21 November 2026</time></p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          BidBuy4U Taiwan price refresh
        </h2>
        <p style={bodyStyle}>
          The refresh ran from 19:55 to 20:35 London time and added 1,133 dated
          BidBuy4U observations, bringing the price history to 3,698 rows.
          Sixteen BidBuy4U listings had no unambiguous price. Five BidBuy4U
          requests and one LCSTW request returned HTTP 302 redirects.
        </p>
        <p style={bodyStyle}>
          LEGO UK and HobbyDigi each returned an HTTP 403 challenge on the first
          request, so checks stopped for both sources. Kidsland and LCSTW price
          checks were skipped because verified parsers were unavailable.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-11-21">21 November 2026</time></p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          Smyths Toys UK Black Friday shelf prices
        </h2>
        <p style={bodyStyle}>
          Added in-store shelf prices for 30 LEGO sets across Speed Champions,
          Technic, Architecture and Editions/Botanicals from a Smyths Toys UK
          store. The store location was unrecorded and online prices were
          unverified. Set 77239 had a shelf label and an empty slot.
        </p>
      </article>

      <article style={panelStyle}>
        <p style={bodyStyle}><time dateTime="2026-11-21">21 November 2026</time></p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          Announced sets and gift-with-purchase details
        </h2>
        <p style={bodyStyle}>
          Added six set pages and recorded a UK announced RRP for the existing Godzilla page.
          Announced RRPs are reference prices and are excluded from the cheapest-offer ranking.
        </p>
        <h3>Official RRP (announced)</h3>
        <ul style={bodyStyle}>
          <li>
            21375 Godzilla launches 27 November 2026. Existing HobbyDigi Hong Kong pricing is retained.{' '}
            <a style={sourceLinkStyle} href="https://brickset.com/sets/21375-1">£349.99 on Brickset</a>{' · '}
            <a style={sourceLinkStyle} href="https://brickset.com/article/135900/21375-godzilla-the-biggest-ever-lego-ideas-set-revealed!">Announcement</a>
          </li>
          <li>
            40976 Prosperity Lion launches 1 January 2027. Brickset first reported it as a gift with purchase,
            then said LEGO.com appeared to list it for sale. Gift-with-purchase availability remains unconfirmed
            and the threshold was not published.{' '}
            <a style={sourceLinkStyle} href="https://brickset.com/sets/40976-1">£26.99 on Brickset</a>{' · '}
            <a style={sourceLinkStyle} href="https://brickset.com/article/135948/lego-prosperity-lion-gift-with-purchase-announced!">Announcement and update</a>
          </li>
          <li>
            71888 Ivo’s Ninja Dojo launches 1 January 2027.{' '}
            <a style={sourceLinkStyle} href="https://brickset.com/sets/71888-1">£249.99 on Brickset</a>{' · '}
            <a style={sourceLinkStyle} href="https://brickset.com/article/135947/lego-ninjago-71888-ivo-s-ninja-dojo-revealed!">Announcement</a>
          </li>
          <li>
            11227 Gabby’s Dollhouse and Doozie’s Doghouse launches in January 2027.{' '}
            <a style={sourceLinkStyle} href="https://brickset.com/sets/11227-1">£17.99 on Brickset</a>{' · '}
            <a style={sourceLinkStyle} href="https://www.thebrickfan.com/lego-gabbys-dollhouse-and-doozies-doghouse-11227-revealed/">Announcement</a>
          </li>
        </ul>
        <h3>Gift with purchase</h3>
        <ul style={bodyStyle}>
          <li>
            40888 Godzilla Logo &amp; Footprint is available with purchase of 21375 Godzilla during
            the Black Friday 2026 shopping event.{' '}
            <a style={sourceLinkStyle} href="https://www.thebrickfan.com/lego-ideas-godzilla-21375-officially-announced/">Announcement</a>
          </li>
          <li>
            40914 Retro Jukebox and 40918 Winter Snow Globe are available from 21 November over LEGO
            Insiders Weekend. The qualifying purchases are £225, $250 or €250 for the Jukebox and
            £155, $170 or €170 for the Snow Globe. Brickset lists 21–29 November 2026 for both promotions.{' '}
            <a style={sourceLinkStyle} href="https://brickset.com/article/136311/lego-insiders-weekend-gifts-with-purchase-revealed">Announcement</a>{' · '}
            <a style={sourceLinkStyle} href="https://brickset.com/sets/40914-1">Jukebox dates</a>{' · '}
            <a style={sourceLinkStyle} href="https://brickset.com/sets/40918-1">Snow Globe dates</a>
          </li>
        </ul>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          21 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          Costco UK member price source
        </h2>
        <p style={bodyStyle}>
          Added 88 unique Costco UK LEGO prices checked on 21 November 2026.
          The crawl inspected 91 product cards across four category pages,
          matched 89 cards to exact set numbers and skipped two ambiguous
          assortments. One matched listing appeared on two pages.
        </p>
        <p style={bodyStyle}>
          Costco UK publishes these prices for members and online-only annual
          subscribers. Offers show Member price, the check date and a link to
          the exact Costco product page. ZoeBrick already has product pages
          for 58 of the sets. The other 30 price records are stored for future
          catalogue coverage.
        </p>
        <a href="https://www.costco.co.uk/how-we-differ" style={sourceLinkStyle}>
          Costco UK membership and pricing
        </a>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          16 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          BrickDeal Carousell price recheck
        </h2>
        <p style={bodyStyle}>
          Rechecked 10 boxed LEGO listings on direct Carousell pages. Each page
          matched the BrickDeal seller account, set number, HKD asking price and
          Brand new condition. These are marketplace asking prices, not sold
          prices; listing visibility does not independently confirm stock.
        </p>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>
            <a href="https://www.carousell.com.hk/p/1471844590/">11390</a> —
            HK$1,400
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1471844272/">11388</a> —
            HK$3,300
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1441747947/">11377</a> —
            HK$4,500
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1356775708/">71836</a> —
            HK$580 (listing title notes box damage)
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1459928264/">11386</a> —
            HK$1,250
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1468013449/">40900</a> —
            HK$80
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1462918030/">75457</a> —
            HK$5,100
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1472670382/">40889</a> —
            HK$270
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1472669485/">76334</a> —
            HK$200
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1472242148/">10371</a> —
            HK$120
          </li>
        </ul>
        <p style={bodyStyle}>
          This is a checked subset only. The seller profile still shows “View
          more,” so it does not establish a complete inventory.
        </p>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          15 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          BrickDeal profile snapshot — 978 additional boxed sets
        </h2>
        <p style={bodyStyle}>
          Added 978 HKD marketplace asking-price observations from the
          user-supplied BrickDeal profile-text snapshot. The capture identified
          1,011 distinct boxed-set IDs; 33 were already recorded, so this batch
          adds the other 978 without duplicating those set IDs.
        </p>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>
            Product names, year, pieces and themes for 137 new catalogue records
            come from Rebrickable&apos;s downloadable set/theme data. Three of
            those products have no local image and use the unavailable image
            fallback.
          </li>
          <li>
            The captured rows are seller asking prices, not completed sales.
            Only the BrickDeal profile URL was retained; individual listing URLs
            and direct-page verification are unavailable for this batch.
          </li>
          <li>
            The profile showed “View more” and the saved capture is not proven
            complete. Current stock is not independently confirmed.
          </li>
        </ul>
        <p style={bodyStyle}>
          The 294 Minifigure-related cards were not mapped into set-price
          history because single figures and complete-series bundles share
          series set IDs. No price comparison is published for those variants
          until the data model can distinguish them. Source:{' '}
          <a href="https://www.carousell.com.hk/u/brickdeal_ins145_ins146/">
            BrickDeal on Carousell
          </a>
          .
        </p>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          15 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          BrickDeal Carousell Hong Kong asking prices
        </h2>
        <p style={bodyStyle}>
          Added 19 dated HKD marketplace asking-price observations from the
          visible BrickDeal profile batch. Every direct listing page matched the
          set number, displayed amount and seller account. These are asking
          prices, not completed sales; listings state Brand new, while stock is
          not independently confirmed.
        </p>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>Set 11390 — HK$1,400</li>
          <li>Set 11388 — HK$3,300</li>
          <li>Set 11377 — HK$4,500</li>
          <li>Set 21370 — HK$730</li>
          <li>Set 72150 — HK$500</li>
          <li>Set 72153 — HK$5,100</li>
          <li>Set 40900 — HK$80</li>
          <li>Set 75457 — HK$5,100</li>
          <li>Set 71836 — HK$580</li>
          <li>Set 11386 — HK$1,250</li>
          <li>Set 40897 — HK$690</li>
          <li>Set 71854 — HK$150</li>
          <li>Set 77982 — HK$350</li>
          <li>Set 72306 — HK$1,080</li>
          <li>Set 40889 — HK$270</li>
          <li>Set 76334 — HK$200</li>
          <li>Set 10371 — HK$120</li>
          <li>Set 71828 — HK$148</li>
          <li>Set 21065 — HK$5,800</li>
        </ul>
        <p style={bodyStyle}>
          Listing titles note box damage for 71836 and 77982, and a damaged box for
          71854. One LEGO poster without a set number was excluded. The profile
          shows “View more”; this is a partial snapshot, not a complete account
          audit. Set 40897 was added to the catalogue from LEGO&apos;s official
          product page.
        </p>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          15 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          Additional BrickDeal boxed-set asking prices
        </h2>
        <p style={bodyStyle}>
          Added 14 more exact-set, boxed LEGO marketplace observations from
          BrickDeal&apos;s visible listings. Direct pages matched each set
          number, seller, HKD asking price, and Brand new condition. These are
          asking prices, not completed sales; a visible listing does not prove
          current stock. The seller profile still shows “View more”, so this
          remains a partial snapshot rather than a complete account inventory.
        </p>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%F0%9F%8E%89%E4%BF%A1%E5%BF%83%E4%BF%9D%E8%AD%89%F0%9F%92%AF%E8%A6%81%E5%B0%B1%E5%87%BA%E5%83%B9%E2%98%91%EF%B8%8F%E5%94%94%E6%B4%97%E5%95%8F%E6%9C%89%E5%86%87%E2%9C%96%EF%B8%8F%F0%9F%97%A3%E7%8F%BE%E6%99%82%E9%BB%9E2%E6%97%A5%E5%85%A7%E4%BA%A4%E6%94%B6%E2%80%BC%EF%B8%8F%E5%85%A8%E6%96%B0%E6%9C%AA%E9%96%8B%E7%9B%92-lego%C2%AE-11383-icons-mayor-manor-1%E7%9B%92-%E8%AC%9D%E7%B5%95-%E8%AC%9B%E5%83%B9l-1459518311">
              Set 11383 — HK$650
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%F0%9F%8E%89%E4%BF%A1%E5%BF%83%E4%BF%9D%E8%AD%89%F0%9F%92%AF%E8%A6%81%E5%B0%B1%E5%87%BA%E5%83%B9%E2%98%91%EF%B8%8F%E5%94%94%E6%B4%97%E5%95%8F%E6%9C%89%E5%86%87%E2%9C%96%EF%B8%8F%F0%9F%97%A3%E7%8F%BE%E6%99%82%E9%BB%9E2%E6%97%A5%E5%85%A7%E4%BA%A4%E6%94%B6%E2%80%BC%EF%B8%8F%E5%85%A8%E6%96%B0%E6%9C%AA%E9%96%8B%E7%9B%92-lego%C2%AE-11387-icons-holiday-house-1%E7%9B%92-%E8%AC%9D%E7%B5%95-%E8%AC%9B%E5%83%B9l-1467616798">
              Set 11387 — HK$740
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%E2%80%A6-1465970779">
              Set 11379 — HK$790
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%E2%80%A6-1466312409">
              Set 40865 — HK$280
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%E2%80%A6-1466313314">
              Set 40875 — HK$440
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%E2%80%A6-1459114888">
              Set 72168 — HK$1,300
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%E2%80%A6-1468725481">
              Set 76348 — HK$750
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/%F0%9F%8E%8A%F0%9F%8E%8A%E9%81%8E%E8%90%AC%E5%A5%BD%E8%A9%95%F0%9F%8E%89%E2%80%A6-1468725620">
              Set 76352 — HK$780
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1466303690/">
              Set 21373 — HK$2,200
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1468013719/">
              Set 40899 — HK$250
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1468236418/">
              Set 72154 — HK$1,950
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1468302669/">
              Set 40958 — HK$220
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1468725296/">
              Set 76347 — HK$400
            </a>
          </li>
          <li>
            <a href="https://www.carousell.com.hk/p/1469410326/">
              Set 21371 — HK$630
            </a>
          </li>
        </ul>
        <p style={bodyStyle}>
          LEGO&apos;s official product page supplies the 40899 title, piece
          count, age rating, and image. No previous price observations were
          overwritten.
        </p>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          14 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          Hong Kong and Taiwan official-store price observations
        </h2>
        <p style={bodyStyle}>
          Added 230 dated observations to the catalogue price history: 115 from
          Kidsland, a LEGO Certified Store in Hong Kong, and 115 from LCSTW, a
          LEGO Authorized Store in Taiwan. Each record is matched by exact LEGO
          set number and retains the displayed pay-today price, any displayed
          list price, the store&apos;s availability wording, and a direct
          product page link. These are store prices, not LEGO.com UK RRP or
          currency conversions.
        </p>

        <div
          style={{
            display: 'grid',
            gap: 12,
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            marginTop: 18,
          }}
        >
          <section
            style={{
              background: '#f6f8fb',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-inset)',
              padding: 16,
            }}
          >
            <h3
              style={{ color: 'var(--ink)', fontSize: 19, margin: '0 0 8px' }}
            >
              Hong Kong · 115 observations
            </h3>
            <p style={{ ...bodyStyle, margin: '0 0 10px' }}>
              Prices in HKD from LEGO Certified Store HK (Kidsland).
            </p>
            <a
              href="https://lego.kidslandgroup.com/categories/2026-new"
              rel="noopener noreferrer"
              style={sourceLinkStyle}
              target="_blank"
            >
              Kidsland 2026 new LEGO listings ↗
            </a>
          </section>
          <section
            style={{
              background: '#f6f8fb',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-inset)',
              padding: 16,
            }}
          >
            <h3
              style={{ color: 'var(--ink)', fontSize: 19, margin: '0 0 8px' }}
            >
              Taiwan · 115 observations
            </h3>
            <p style={{ ...bodyStyle, margin: '0 0 10px' }}>
              Prices in TWD from LEGO Authorized Store Taiwan (LCSTW).
            </p>
            <a
              href="https://www.lcstw.com.tw/categories/2026"
              rel="noopener noreferrer"
              style={sourceLinkStyle}
              target="_blank"
            >
              LCSTW 2026 LEGO listings ↗
            </a>
          </section>
        </div>
      </article>

      <article style={panelStyle}>
        <p
          style={{
            color: 'var(--blue)',
            fontSize: 'var(--text-small)',
            fontWeight: 850,
            margin: '0 0 8px',
          }}
        >
          14 November 2026
        </p>
        <h2 style={{ color: 'var(--ink)', fontSize: 27, margin: '0 0 12px' }}>
          HobbyDigi Hong Kong LEGO prices
        </h2>
        <p style={bodyStyle}>
          Added seven dated HKD observations after checking each exact HobbyDigi
          product page. These are retailer prices, not LEGO RRP; availability is
          the wording shown on each page at the check date.
        </p>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-21375-ideas-godzilla">
              21375 Godzilla
            </a>{' '}
            — HK$2,949 (regular HK$3,299); available to order. LEGO announced
            release from 27 November 2026.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30723-ninjagor-polybag-ninja-cole-s-car">
              30723 Ninja Cole&apos;s Car
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30728-star-warstm-polybag-the-razor-cresttm-mini-build">
              30728 The Razor Crest Mini-Build
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30732-minecraftr-polybag-alex-s-campfire-conflict">
              30732 Alex&apos;s Campfire Conflict
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-30736-technictm-polybag-white-seaplane">
              30736 White Seaplane
            </a>{' '}
            — HK$49; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-40898-icons-venetian-water-taxi">
              40898 Venetian Water Taxi
            </a>{' '}
            — HK$499; in stock.
          </li>
          <li>
            <a href="https://www.hobbydigi.com/zh_hant_hk/lego/legor-40900-exclusive-scary-haunted-tree">
              40900 Scary Haunted Tree
            </a>{' '}
            — HK$199; in stock.
          </li>
        </ul>
        <p style={bodyStyle}>
          The category pages were used only to discover products. Other listings
          remain unverified and were not imported; this update is not a complete
          refresh of all HobbyDigi LEGO prices.
        </p>
      </article>

      <article style={panelStyle}>
        <h2 style={{ color: 'var(--ink)', fontSize: 24, margin: '0 0 10px' }}>
          Matching and availability notes
        </h2>
        <ul style={{ ...bodyStyle, paddingLeft: 22 }}>
          <li>
            Only exact set-number matches were imported. Five Kidsland IDs
            (11388, 21375, 40872, 40873, 40883) and five LCSTW IDs (11388,
            21375, 40872, 40879, 76470) were left out because they did not match
            a catalogue product; this does not mean the stores do not list them.
          </li>
          <li>
            Set 21067 was listed at HK$2,184 (regular HK$2,299) by Kidsland and
            NT$7,999 (regular NT$10,999) by LCSTW. Both direct product pages
            indicated sold out when checked; neither price is presented as
            available stock.
          </li>
          <li>
            No earlier observation was overwritten. The new dated rows are
            appended, so the product detail price-history charts can show the
            November snapshot alongside other recorded observations.
          </li>
        </ul>
      </article>

      <p style={{ ...bodyStyle, fontSize: 'var(--text-small)' }}>
        Browse a set to see its recorded offers and direct seller links. For
        implementation notes, see the project changelog in the repository.
      </p>
    </main>
  );

  return (
    <>
      <header className="catalogue-header">
        <SiteHomeLink />
      </header>
      {content}
      <SiteFooter version={version} />
    </>
  );
}
