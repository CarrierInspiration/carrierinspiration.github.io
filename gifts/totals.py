"""Adds up the gifts for each need from Stripe, adds any spending just reported, and writes totals only.
Reads STRIPE_KEY (read-only), and NEED and AMOUNT when spending is reported, from the environment.
Never prints or saves a name, an email or a single gift. Until needs.json says "live": true it only checks the key.
Usage: python3 totals.py FOLDER"""
import base64, datetime, json, os, sys, urllib.error, urllib.parse, urllib.request


def get(url, auth):
    req = urllib.request.Request(url, headers={'Authorization': auth, 'User-Agent': 'gift-totals'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        # The reply body can hold account details, so only the code is shown.
        raise SystemExit(f'{urllib.parse.urlsplit(url).netloc} answered {e.code}') from None


def basic(key):
    return 'Basic ' + base64.b64encode((key + ':').encode()).decode()


CAN = {'checkout/sessions': 'checkout_session_read', 'payment_intents': 'payment_intent_read',
       'charges': 'charge_read', 'balance_transactions': 'balance_read'}


def check_key(key, fetch=get):
    """Say what is wrong with the key, if anything, without showing the key or any account detail."""
    if not key:
        raise SystemExit('No key is saved yet under the name STRIPE_KEY')
    if key.startswith('sk_'):
        raise SystemExit('This key has full access. Delete it in Stripe and make one with only the four Read permissions')
    if not key.startswith('rk_live_'):
        raise SystemExit('This does not look like a live restricted Stripe key')
    missing = []
    for path, name in CAN.items():
        try:
            fetch(f'https://api.stripe.com/v1/{path}?limit=1', basic(key))
        except SystemExit as e:
            if not str(e).endswith('403'):
                raise
            missing.append(name)
    if missing:
        raise SystemExit('The key still needs Read for: ' + ', '.join(missing))
    try:
        fetch('https://api.stripe.com/v1/customers?limit=1', basic(key))
    except SystemExit:
        return 'The key works'
    return 'The key works, but it can read more than it needs'


def stripe_gifts(link, key, fetch=get):
    """Money given through one payment link, in cents: (given after refunds, card fees)."""
    auth = basic(key)
    given = fees = 0
    after = None
    while True:
        q = [('payment_link', link), ('status', 'complete'), ('limit', '100'),
             ('expand[]', 'data.payment_intent.latest_charge.balance_transaction')]
        if after:
            q.append(('starting_after', after))
        page = fetch('https://api.stripe.com/v1/checkout/sessions?' + urllib.parse.urlencode(q), auth)
        for s in page['data']:
            if s['payment_status'] != 'paid':
                continue
            if s['currency'] != 'usd':
                raise SystemExit('A gift is not in US dollars; totals left as they were')
            charge = s['payment_intent']['latest_charge']
            given += charge['amount'] - charge['amount_refunded']
            fees += (charge.get('balance_transaction') or {}).get('fee', 0)
        if not page['has_more']:
            return given, fees
        after = page['data'][-1]['id']


def report(spending, names, need, dollars):
    """Add one spending report from the private button. A minus amount corrects a mistake."""
    if need not in names:
        raise SystemExit('Unknown need')
    try:
        cents = round(float(dollars.replace('$', '').replace(',', '')) * 100)
    except (ValueError, OverflowError):
        raise SystemExit('The amount must be a number, such as 25 or 25.50') from None
    spending[need] = spending.get(need, 0) + cents
    if spending[need] < 0:
        raise SystemExit('That would make the total spent less than zero')
    return spending


def build(needs, spending, key, fetch=get):
    rows = []
    for n in needs:
        given, fees = stripe_gifts(n['payment_link'], key, fetch)
        rows.append({'name': n['name'], 'goal': n['goal'] * 100, 'given': given, 'fees': fees,
                     'spent': spending.get(n['name'], 0)})
    return rows


def load(path, empty):
    try:
        return json.load(open(path))
    except FileNotFoundError:
        return empty


if __name__ == '__main__':
    folder = sys.argv[1]
    key = os.environ.get('STRIPE_KEY', '').strip()
    plan = json.load(open(folder + '/needs.json'))
    if not plan['live']:
        print(check_key(key))
        print('Nothing was added up or published: the section is not live yet')
        sys.exit()
    needs = plan['needs']
    spending = load(folder + '/spending.json', {})
    if os.environ.get('AMOUNT'):
        report(spending, [n['name'] for n in needs], os.environ.get('NEED', ''), os.environ['AMOUNT'])
        json.dump(spending, open(folder + '/spending.json', 'w'), indent=1)
    rows = build(needs, spending, key)
    old = load(folder + '/totals.json', {})
    today = datetime.date.today()
    stale = not old or (today - datetime.date.fromisoformat(old['written'])).days >= 7
    if rows != old.get('needs') or stale:
        json.dump({'written': today.isoformat(), 'needs': rows}, open(folder + '/totals.json', 'w'), indent=1)
        print('Totals updated')
    else:
        print('No change')
