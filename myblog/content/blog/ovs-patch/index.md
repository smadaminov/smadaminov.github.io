---
title: How to submit a patch for Open vSwitch
description: "From a local Git branch to the Open vSwitch mailing list, here’s how to prepare, check, and send a patch."
date: "2015-05-06T23:46:37.121Z"
---

## 1. Create a branch and commit your changes

Start a new branch for the patch.

```sh
git checkout -b <some_branch_name>
```

Make your changes on that branch, then stage the files and commit them.

```sh
git add <changed files>
git commit -m "<commit message>"
```

## 2. Generate the patch files

Choose one of the following commands.

**With a cover letter**

```sh
git format-patch master --cover-letter
```

**Without a cover letter**

```sh
git format-patch master
```

Review the generated files and finish formatting the patch.

## 3. Check the patch

Run the tests, then check the latest non-merge commit on your branch.

```sh
make check
./utilities/checkpatch.py -1
```

If you edited the generated patch before sending it, pass its filename to `./utilities/checkpatch.py` to check the exact version you’ll submit.

## 4. Send the patch

To send the latest commit directly to the Open vSwitch development mailing list, let Git generate the email from the commit.

```sh
git send-email --to=dev@openvswitch.org -1 HEAD
```

If you edited a generated patch or prepared a cover letter, pass those files to `git send-email` in delivery order, starting with the cover letter. This preserves your edits. [Git send-email documentation](https://git-scm.com/docs/git-send-email)

## Troubleshooting

### `git: 'send-email' is not a git command`

On systems that use APT, install the Git email package.

```sh
sudo apt install git-email
```

### `Unable to initialize SMTP properly`

Open your Git configuration.

```sh
git config -e
```

Add a `[sendemail]` section with your sender address, SMTP username, and provider’s SMTP hostname. For providers that support it, use implicit TLS on port 465. Git calls this mode `ssl` and starts TLS as soon as it connects.

```ini
[sendemail]
    from = works.on.my.machine@example.com
    smtpserver = smtp.example.com
    smtpserverport = 465
    smtpencryption = ssl
    smtpuser = works.on.my.machine@example.com
```

### References

- [RFC 8314 §3.3](https://datatracker.ietf.org/doc/html/rfc8314#section-3.3)
- [Git documentation](https://git-scm.com/docs/git-send-email)
