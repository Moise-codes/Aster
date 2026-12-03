
The main idea: an AI editor that works on the network and budget people actually have

1. The agent keeps working when your connection drops. You give it a task and it runs on our server, not in your browser tab. Your connection can drop, your laptop can sleep, the power can go out. When you reconnect, the finished, tested change is waiting for your review. Competitors' agents mostly die when the tab or connection dies.
2. A low-data mode. Only small diffs travel over the network, never whole files, and the app shows how much data each task used. It's designed to work on a phone hotspot.
3. Paying the way people actually pay. Prices in local currency, MTN MoMo and Airtel Money, and paying per task instead of a $20/month card subscription. Many developers in Rwanda can't buy Cursor at all, simply because of payment.
4. The cost shown before running. "This task will cost about 40 RWF." No competitor does this well.

Nobody serious owns this market, and you've felt the problem yourself.

Other ideas worth considering

5. Proof attached to every change. Each proposed change arrives with the tests it ran and their results, plus before-and-after screenshots of the running app. You review the evidence, not just the code. That matches our "nothing lands until you've reviewed it" promise.
6. A "why" memory for the codebase. Every accepted change stores the request, the plan and the reasoning, linked to the lines it touched. Months later you click any line, ask "why is this here?", and get the real answer.
7. Mentor mode. "Umuhanga" means expert. The agent can explain its changes in Kinyarwanda, Swahili or French, and check that you understood. Teachers at Rwanda Coding Academy, African Leadership University or bootcamps get a classroom view of students' work. That opens a market (education) where the big editors are weak.
8. Starter kits for local services. The agent knows how to build with MTN MoMo payments, USSD menus, SMS gateways and Rwandan government service integrations. A developer asks for "a shop with MoMo checkout" and gets working, tested code. Global tools do this poorly because their training data barely covers these services.

My recommendation

Don't try to beat Cursor at being Cursor. Pick ideas 1 to 4 as the core identity: the AI editor for developers on unreliable internet who pay in local money, starting with Rwanda and East Africa. Add 5 as the trust feature, and keep 7 and 8 as growth paths.

That turns "made in Kigali" from decoration into the reason the product exists. The tagline could become something like "Built for the internet you actually have."

These are ideas only, as you asked; nothing has changed in the code. If one appeals to you, we can plan it next, step by step as usual. I can also write this up as a short pitch page if you want to share it with your contributors.

Sautéed for 1m 17s · done 8:52 PM

❯ could now we take all 1 to 4 ideas  and embed them in our project as the core idea now  then start to code it and for pricing we use rwandan francs and momo not those dollars but authentication remains that email as normal but with paying one uses mtn mobile number or airtel  mobile number and our ai tries to continue over unstable network and all those ideas first make a profssional implementation of those ideas into our app now to be a profssional combined one

This is a big change, so I'll pin down the decisions only you can make before writing code. What I already know from our code:

- Today the agent runs inside the browser's open request. If the connection drops, the run is cancelled.
- Pricing is in dollars, and no payment code exists yet.
- Sign-in stays email, Google and GitHub, as you said. MoMo is only for paying.

Answered Claude's questions:
· How should Umuhanga receive MTN MoMo and Airtel Money payments? (Either way, MTN and Airtel each require a merchant/business account; the code will talk to them through one internal interface, so this can change later.) → Direct MTN + Airtel APIs (Recommended)
· How should people pay for the agent? → Prepaid wallet (Recommended)
· Should new accounts get some free agent usage so people can try it before paying? → Monthly free credit (Recommended)
OAuth token revoked · Please run /login

❯ hi
OAuth token revoked · Please run /login
                                                                       ✘ Auto-update failed · Run claude doctor
─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
❯ Once fixed, resend y
