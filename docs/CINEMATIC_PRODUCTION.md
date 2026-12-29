# Kissan360 introduction production package

This is a 75-second production script. The repository includes a 77-second Urdu-narrated visual edit built from the supplied presenter portrait, generated scenes and actual application screenshots. Synthetic Urdu voices are used because the supplied recording contains English test speech. The characters have camera movement but no synchronized mouth animation. Obtain the user's portrait and recorded voice directly before producing presenter shots. Do not infer the user's appearance. The timings in the accompanying VTT files are a guide and must be retimed to the finished edit.

## Characters and continuity

Farmer A is a middle-aged Punjabi farmer in an earth-toned shalwar kameez and a light cotton turban. Farmer B is a younger Punjabi farmer in a muted blue shalwar kameez and a neutral waistcoat. Keep clothing, age, facial features and voices consistent across shots. Taqi is the real presenter, using the supplied portrait only after it is available and with his own recorded voice when provided. Do not claim a generated likeness is the actual presenter.

## Shot list and dialogue

| Time | Picture, camera and light | Urdu dialogue or audio | Production prompt |
| --- | --- | --- | --- |
| 00–08 | Village field at dawn, wide establishing shot, gentle lateral movement, soft natural light. Farmer A checks the sky. | A: موسم بدلتا رہتا ہے۔ اس موسم میں کون سی فصل لگائیں؟ | Realistic rural Punjab wheat fields, two Pakistani farmers in the specified clothing, soft dawn, observational cinematography, no logos or text. |
| 08–16 | Medium two-shot with shallow depth of field, field notes in foreground. | B: اخراجات بھی بڑھ رہے ہیں، مشینری اور مناسب منڈی کا نرخ ڈھونڈنے میں وقت لگتا ہے۔ | Same two farmers and clothes as previous shot, natural conversation beside field, restrained handheld camera, no added dialogue text. |
| 16–24 | Presenter enters a quiet farm setting, eye-level mid shot, daylight. Cut only after identity reference and voice are supplied. | تقی: میں تقی ہوں۔ کسان ۳۶۰ کھیتی کی مفید معلومات ایک جگہ لاتا ہے۔ | Presenter based only on the user-authorized portrait, match hairstyle and glasses, respectful natural appearance. Use user's recorded voice. |
| 24–35 | Cut to an actual captured session of the farm and planner screens using demonstration data. Slow crop into the comparison table. | اپنے کھیت کا ریکارڈ رکھیں اور دستیاب معلومات سے فصلوں کا موازنہ کریں۔ | Screen capture from the running application. Do not invent UI or values. Blur any personal information. |
| 35–45 | Actual Khata and weather screens. Gentle match cut from notebook to ledger. | اخراجات اور آمدنی درج کریں، کام کی منصوبہ بندی سے پہلے موسم دیکھیں۔ | Use actual screens with demonstration data and visible weather source and timestamp. |
| 45–55 | Actual mandi and machinery pages, then farmers review the screen. | منڈی کے درج شدہ نرخ دیکھیں اور مشینری کی بکنگ درخواست بھیجیں۔ | Preserve labels showing demonstration prices and booking status. Maintain farmer continuity. |
| 55–65 | Presenter addresses camera, calm medium shot. | یہ تجرباتی اندازے ہیں۔ فیصلے سے پہلے ماخذ، تاریخ اور مقامی مشورہ دیکھیں۔ | Presenter identity and voice as authorized, no overlay implying validated agronomic advice. |
| 65–75 | Wide sunset field dissolves to original Kissan360 logo and message. | کسان ۳۶۰۔ بہتر کاشت، بہتر فیصلے۔ | Sunset rural Punjab, simple logo end card, text “Smarter Farming. Better Decisions.” |

## Sound and editing

Record each voice on a separate track in a quiet room. Match the language and tone to the speaker. Use the presenter's own recording when available. If it is not available, leave a clearly marked replaceable voiceover track. Layer low-level rural ambience and use short crossfades. Optional music must be appropriately licensed or original and kept below speech. Avoid impersonation, invented endorsements and unsupported agricultural claims.

Capture real application screens using seeded demonstration data. Check all visible names, prices and dates before export. Render 16:9 H.264 MP4 with AAC audio, with the film's captions retimed and verified. WebVTT files in `frontend/public/media/` are proposed subtitles, not a transcription of an existing recording. Check Urdu text and pronunciation with a fluent speaker.

## Installation and verification

Place the finished film in `frontend/public/media/kissan360-intro.mp4` or set `VITE_INTRO_VIDEO_URL` at frontend build time. Set `VITE_INTRO_FIRST_VISIT=true` before the build to show the introduction once per browser, or open `/presentation` directly. The header offers replay. No video or paid service is included, and no provider is called automatically. Restart the Vite development server after changing environment values. For remote media, the host must permit range requests, HTTPS and appropriate CORS for caption tracks. Native controls provide pause, volume, full screen and subtitle selection where supported.

Do not add private recordings or the finished large video to Git. Use an authorized private storage service or approved Git LFS workflow. The current player displays a clear error when the asset is missing. The Playwright test covers the missing-media state, controls, track presence, skip, replay navigation and mobile layout. Actual playback and subtitle timing require the finished MP4 and have not been verified.


