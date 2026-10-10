'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { LanguageRibbon } from '@/components/promo/LanguageRibbon';
import { STRINGS } from '@/lib/constants/strings';
import { detectVisitorOS, isStandaloneApp } from '@/lib/os/detector';
import styles from './showcase.module.css';

const features = [
  {
    number: '01',
    image: '/images/buttons/os_search.png',
    title: 'விரைவு தேடல் (Search)',
    copy: 'பாடல் எண்ணையோ, முதல் வரியையோ உள்ளிடுங்கள். ஆராதனையின் ஓட்டத்தை நிறுத்தாமல் சரியான பாடலை வினாடிகளில் கண்டுபிடியுங்கள்.',
  },
  {
    number: '02',
    image: '/images/buttons/os_table.png',
    title: 'அகரவரிசை அட்டவணை',
    copy: '30 தமிழ் பிரிவுகள், சிறப்புப் பிரிவு .... மற்றும் மலையாளப் பாடல்கள்—அனைத்தும் இயல்பான வரிசையில்.',
  },
  {
    number: '03',
    image: '/images/buttons/os_fav.png',
    title: 'விருப்பமான பாடல்கள்',
    copy: 'அடிக்கடி பாடும் கீதங்களை ஒரே தொடுதலில் சேமித்து, அடுத்த ஆராதனைக்குத் தயாராக வைத்திருங்கள்.',
  },
  {
    number: '04',
    image: '/images/buttons/os_songsheet.png',
    title: 'பாடல் தாள்கள் (Sheets)',
    copy: 'பாடகர்கள், இசைக் கலைஞர்கள் மற்றும் ஆராதனைக் குழுக்களுக்கு ஒழுங்குபடுத்தப்பட்ட பாடல் தாள்கள் மற்றும் சுரங்கள்.',
  },
];

export default function ShowcasePage() {
  const router = useRouter();

  useEffect(() => {
    if (isStandaloneApp()) {
      router.replace('/?bypass=1');
      return;
    }

    if (detectVisitorOS() === 'ios') {
      router.replace('/?bypass=1');
    }
  }, [router]);

  const handleBypassToWebApp = () => {
    router.push('/?bypass=1');
  };

  return (
    <main className={`${styles.page} showcase-page-root`}>
      <div className={styles.shell}>
        <nav className={styles.nav} aria-label="Showcase navigation">
          <Link href="/showcase" className={styles.brand} aria-label="Thuthiyin Geethangal showcase home">
            <Image className={styles.brandIcon} src="/icons/icon-192.png" width={42} height={42} alt="" priority />
            <span>Thuthiyin Geethangal</span>
          </Link>
          <div className={styles.navActions}>
            <a className={styles.navButton} href={STRINGS.androidApkDownloadUrl} target="_blank" rel="noopener noreferrer">Download Android <span aria-hidden="true">↓</span></a>
          </div>
        </nav>

        <section className={styles.hero} aria-labelledby="showcase-title">
          <div className={styles.musicAtmosphere} aria-hidden="true">
            <span className={styles.musicNote}>♪</span>
            <span className={styles.musicNote}>♫</span>
            <span className={styles.musicNote}>♩</span>
            <span className={styles.musicNote}>♬</span>
            <span className={styles.staffLines} />
          </div>
          <div className={styles.heroCopy}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true">♪</span>
              Tamil &amp; Malayalam Hymnal
            </div>
            <div className={styles.languageLine}>
              <LanguageRibbon />
            </div>
            <h1 id="showcase-title" className={styles.tamilText} lang="ta">
              பாடல்கள். தாள்கள்.
              <span>ஆராதனை.</span>
            </h1>
            <p className={`${styles.heroLead} ${styles.tamilText}`} lang="ta">
              <strong>துதியின் கீதங்கள் (Thuthiyin Geethangal)</strong> — தலைமுறைகளாகப் பாடப்பட்ட கிறிஸ்தவ கீதங்களை, எளிய தேடல், பாடல் தாள்கள் மற்றும் முழுமையான ஆஃப்லைன் அணுகலுடன் உங்கள் கைகளில் கொண்டு வரும் இலவச செயலி.
            </p>
            <div className={styles.heroActions}>
              <a className={styles.primaryButton} href={STRINGS.androidApkDownloadUrl} target="_blank" rel="noopener noreferrer">Download Android APK <span aria-hidden="true">↓</span></a>
            </div>
            <div className={styles.trustRow} aria-label="Application highlights">
              <span>100% free</span>
              <span>No advertisements</span>
              <span>Works offline</span>
            </div>
          </div>

          <div className={styles.visual} aria-label="Thuthiyin Geethangal app preview">
            <div className={styles.visualGlow} aria-hidden="true" />
            <div className={styles.orbit} aria-hidden="true" />
            <div className={styles.offlineBadge}>
              <strong>Ready without Wi-Fi</strong>
              <span>Your complete song catalog stays available offline.</span>
            </div>
            <div className={styles.phone}>
              <div className={styles.phoneScreen}>
                <Image
                  className={styles.phoneScreenshot}
                  src="/images/promo/real-app-home.png"
                  width={590}
                  height={1078}
                  sizes="(max-width: 720px) 270px, 292px"
                  alt="Actual Thuthiyin Geethangal application home screen"
                  priority
                />
              </div>
            </div>
            <div className={styles.nowReading} aria-hidden="true">
              <div className={styles.nowReadingLabel}>Now reading · 299</div>
              <strong>ஆராதனை உமக்கே</strong>
              <div className={styles.songLines}><span /><span /><span /></div>
            </div>
          </div>
        </section>
      </div>

      <section className={`${styles.section} ${styles.storyBand}`} aria-labelledby="story-heading">
        <div className={`${styles.shell} ${styles.storyGrid}`}>
          <div>
            <div className={`${styles.sectionKicker} ${styles.storyLabel} ${styles.tamilText}`} lang="ta">உருவாக்கப்பட்ட வரலாறு · The Story Behind the App</div>
            <h2 className={`${styles.storyQuote} ${styles.tamilText}`} id="story-heading" lang="ta">ஒரு பாடல் புத்தகம். பல தலைமுறைகளின் சாட்சி.</h2>
          </div>
          <div className={`${styles.storyCopy} ${styles.tamilText}`} lang="ta">
            <p>பல ஆண்டுகளாக திருச்சபைகள், குடும்பப் பிரார்த்தனைகள், உபவாசக் கூட்டங்கள் மற்றும் வாலிபர் ஐக்கியங்களில் பாடப்பட்ட பொக்கிஷமான பாடல் புத்தகம் <strong>துதியின் கீதங்கள்</strong>.</p>
            <p>அச்சில் பாதுகாக்கப்பட்ட அந்தப் பாரம்பரியத்தை, ஆராதனை நேரத்தில் பாடல் எண்ணையோ வரியையோ உடனே கண்டுபிடிக்கக்கூடிய நவீன அனுபவமாக மாற்றினோம்—அதன் ஆன்மாவை மாற்றாமல்.</p>
            <div className={styles.stats}>
              <div className={styles.stat}><strong>100%</strong><span>Offline after sync</span></div>
              <div className={styles.stat}><strong>2</strong><span>Tamil + Malayalam</span></div>
              <div className={styles.stat}><strong>0</strong><span>Ads or distractions</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="features-heading">
        <div className={styles.shell}>
          <div className={styles.featuresIntro}>
            <div>
              <div className={`${styles.sectionKicker} ${styles.tamilText}`} lang="ta">செயலியின் சிறப்பம்சங்கள் · Core features</div>
              <h2 className={styles.sectionHeading} id="features-heading">Everything you need. Nothing in the way.</h2>
            </div>
            <p>Designed to disappear into the background so the congregation, the words, and the moment remain at the centre.</p>
          </div>
          <div className={styles.bento}>
            {features.map((feature) => (
              <article className={styles.featureCard} key={feature.number} lang="ta">
                <span className={styles.cardNumber}>{feature.number}</span>
                <div className={styles.featureIcon}>
                  <Image src={feature.image} alt="" width={58} height={58} />
                </div>
                <h3 className={styles.tamilText}>{feature.title}</h3>
                <p className={styles.tamilText}>{feature.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.readerSection}`} aria-labelledby="reader-heading">
        <div className={styles.shell}>
          <div className={styles.realScreensIntro}>
            <div>
              <div className={`${styles.sectionKicker} ${styles.tamilText}`} lang="ta">உண்மையான செயலி · Real app screens</div>
              <h2 className={styles.sectionHeading}>Not a concept. Already helping people sing.</h2>
            </div>
            <p>Browse song sheets, move into a selected song list, and open clear Tamil lyrics—the actual Android experience, captured from the app.</p>
          </div>
          <div className={styles.realScreensGrid}>
            <figure className={styles.realScreenCard}>
              <Image src="/images/promo/app-overview.png" width={1080} height={1080} alt="Thuthiyin Geethangal Android app home screen and song-sheet catalog" />
              <figcaption>Home and song-sheet catalog</figcaption>
            </figure>
            <figure className={styles.realScreenCard}>
              <Image src="/images/promo/app-flow.png" width={1080} height={1080} alt="Android app flow from song sheets to song list and Tamil lyrics" />
              <figcaption>Sheets → song list → lyrics reader</figcaption>
            </figure>
          </div>
          <div className={styles.readerPanel}>
            <div className={styles.readerCopy}>
              <div className={styles.sectionKicker}>Made for the moment</div>
              <h2 className={styles.sectionHeading} id="reader-heading">Read clearly. Sing freely.</h2>
              <p>A calm lyrics view keeps every word readable in bright halls, dark stages, and long worship sessions. Adjust the type, keep the screen awake, or save a hymn for later.</p>
              <div className={styles.readerChecks}>
                <span>Adjustable Tamil and Malayalam text</span>
                <span>Screen wake-lock while reading</span>
                <span>Durable offline favourites</span>
              </div>
            </div>
            <div className={styles.readerVisual}>
              <div className={styles.lyricsCard} aria-label="Example lyrics reader">
                <div className={styles.lyricsHeader}>
                  <span className={styles.songIndex}>SONG 299</span>
                  <div className={styles.lyricsControls} aria-hidden="true"><span>−</span><span>A</span><span>+</span></div>
                </div>
                <h3 className={styles.tamilText} lang="ta">ஆராதனை உமக்கே<br />ஆராதனை உமக்கே</h3>
                <p className={styles.tamilText} lang="ta">வானமும் பூமியும் உம்மைப் பாடிடும்<br />எங்கள் இதயமும் உம்மைத் தேடிடும்<br />என்றென்றும் மகிமை உமக்கே</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.platformSection}`} aria-labelledby="platform-heading" id="android-download">
        <div className={styles.shell}>
          <div className={`${styles.sectionKicker} ${styles.tamilText}`} lang="ta">மொபைல் சாதனங்களில் பெற · Get the app</div>
          <h2 className={styles.sectionHeading} id="platform-heading">Your hymnal, on every screen.</h2>
          <div className={styles.platformGrid}>
            <article className={`${styles.platformCard} ${styles.tamilText}`} lang="ta">
              <div className={styles.platformTop}>
                <div className={styles.platformMark} aria-hidden="true">A</div>
                <span className={styles.platformPill}>Direct APK</span>
              </div>
              <h3>Android பயனர்களுக்கு</h3>
              <p>அதிகாரப்பூர்வ Android செயலியை நேரடியாகப் பதிவிறக்குங்கள். இலவசம், விளம்பரங்கள் இல்லை, முழுமையான ஆஃப்லைன் அணுகல்.</p>
              <a className={styles.platformButton} href={STRINGS.androidApkDownloadUrl} target="_blank" rel="noopener noreferrer">Download Android APK <span aria-hidden="true">↓</span></a>
            </article>
            <article className={`${styles.platformCard} ${styles.tamilText}`} lang="ta">
              <div className={styles.platformTop}>
                <div className={styles.platformMark} aria-hidden="true">iOS</div>
                <span className={styles.platformPill}>Web App</span>
              </div>
              <h3>iPhone &amp; iPad பயனர்களுக்கு</h3>
              <p>Safari-ல் இணைய செயலியைத் திறந்து முகப்புத் திரையில் சேர்த்தால், முழுத்திரை PWA அனுபவத்தைப் பெறலாம்.</p>
              <div className={styles.iosSteps} aria-label="iOS installation steps">
                <span>1 · Open Safari</span><span>2 · Tap Share</span><span>3 · Add to Home Screen</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.finalCta} aria-labelledby="final-cta-heading">
        <div className={styles.shell}>
          <div className={styles.finalCard}>
            <h2 id="final-cta-heading">The songs you know, ready on Android.</h2>
            <p>Install the official application for offline lyrics, song sheets, favourites, and distraction-free worship.</p>
            <a className={styles.finalButton} href={STRINGS.androidApkDownloadUrl} target="_blank" rel="noopener noreferrer">Get the official APK <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </section>

      <footer className={`${styles.shell} ${styles.footer}`}>
        <span>© 2026 Thuthiyin Geethangal · Built for worship, shared freely.</span>
        <button id="showcase-bypass-webapp-btn" type="button" onClick={handleBypassToWebApp}>
          Try Out Web App (iOS Version) →
        </button>
      </footer>
    </main>
  );
}
