import { getApps, initializeApp, cert } from "firebase-admin/app";
import type { App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const DEFAULT_PROJECT_ID = "homefitphysiotheraphy";
const DEFAULT_CLIENT_EMAIL = "firebase-adminsdk-fbsvc@homefitphysiotheraphy.iam.gserviceaccount.com";
const DEFAULT_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDAQdtqVzPv12pl\nqjFSqMt0yyexkgYVo51nQh++1VQvDZEj7kgZ9G62j59plVryWFYPBMGkhELJl6XI\nNt9Tb64/jGuj9XjBKZcm7gYdDulS0Ga4W5Ka91fCYoOVjIkEv0S53taWuFMx0AlR\nGx0xk+/GzNEyI+NpX3ZzQc/zFsiPAOfQsbg8/kw/HqXGoqWnisy8gLRn8r/f2mth\nPj/dZk0XXxsAQ8t9b3Av7ZDFbo6KjG56ACSt64C6KvB6ciwjI9qnwRR7Q7PzX5yV\nKTEBwlMG9HbScj5qwJxnyRW0TZ7TetechBHEyeIvsoRUadhiREQjmI53Lnijg3tb\nsb0uCyybAgMBAAECggEAQVyCZGpGIXWKWgrc3t284bWJhqB+yg+IXUkJMt8i0iZa\nIC2LvKsxkoZMa2BX/YkTpOJ4lN5UOGYCeglRrnOK+VbbZ2/2QDFMDnOgh3OA1mM8\ncNPNCTsqzk6grpCLKp5+FnTQXohG3Gn+KOE/cRH61Arg2huCXloSkoee02V9BMRx\nUtkjuNqs2/1ChHUnBzR5qETaADiU30LU2e3iBV10Ty/fe4+zeGik2FkylUzbu9ba\nUSk+RU+w2EviPZ1ZdpRLnKgovqZPfmDPZQQcTMR4ood9NikRxI05i2S2XotefDC7\nP2tYeoFW6AhyPU08ttTuM1EC32ZeoEPN9tTORrsxrQKBgQD932m6mRJ4PKiLAaIR\nIceAQzA9CZl9gc+vgLU21jGSbFPpSIPI2JQeUoCmWOA6NkyDKH0PfwXMmoHT99Eo\nuC9wIdKrqe9CXlIZFtdxzdpWkylEaYMRETqwkmTdRGzM0f5/Lq6tipldOvbtQArc\nOiPjibPVsiPvL04N0SxlnIm0DwKBgQDB3kWK6f/EMSG+8h2DBmuvL6/o1f3hFxbz\nu2oiQ0Z5KDNlMunfkGuxW3l8hgMvzPAx6Xh4/rtxLB/dTfVXo6voN5WiVRnMOUBB\naVVA34EW+gdHyPsJF49Uj/YEo0OO5I6362qvsFAuQrpJ5jds2TxB1BTZw4zpg3B3\nSG8M7I1CtQKBgHDhac2CSmgT8Iz+SOV9M4ugVE6PeiQIGCRdAjZDvv7wE89iYtZn\nFlT1MibE1c6MXjDjS9gcDqQO/zMUuXd1jgI5x8Z0ZOIJtk9ZjKoZcb+U54B3ucNY\n+dORBDAuQIJBzPsX8qtPOSnvEeQj2bBaWaLOk5us/bVYP0h9fVQg6kmZAoGAEFc/\n3Vmj6VGK2qFlw2mDIh0O4r1GzPY5RQoDBChPhF7TFjCYbfOqYCSptMlG83x+snZP\nZUNzYTKq7OhpSZ3OG6CzyB8MMZ6Rv/G08ebk5p7khjR2lGmb9zC7N+DbDOxO60m4\nkF54I64ULa5t9YrJ/XJ233QQKI6fqC4+zgQSVBECgYAPitwQNC+fX/1w3LPNm+z6\nouALKWvDab9lM5n/MS13acAegDBOrJk1/VCzvYDI/iUTpE/UKQQVrXPx6M1GXwy2\nLjsE3F0iSbAxCs5kvodykd27F9S7HYM425IT++7XKSvvD3m54eCi4v2YT1tOMLIg\nCx65k5X5YvStQeeDKw+HBg==\n-----END PRIVATE KEY-----\n";

export function getFirebaseAdmin() {
  const apps = getApps();
  let app: App;

  if (apps.length > 0) {
    app = apps[0];
  } else {
    const projectId = process.env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || DEFAULT_CLIENT_EMAIL;
    let privateKey = process.env.FIREBASE_PRIVATE_KEY || DEFAULT_PRIVATE_KEY;

    if (privateKey) {
      privateKey = privateKey.trim().replace(/^[\"\']|[\"\']$/g, "");
      privateKey = privateKey.replace(/\\n/g, "\n");
    }

    app = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }

  return {
    auth: getAuth(app),
    db: getFirestore(app),
  };
}
