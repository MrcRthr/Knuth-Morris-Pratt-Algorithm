
#include <stdio.h>
#include <string.h>

#define MAX 1000

void removeNewline(char str[]) {
    str[strcspn(str, "\n")] = '\0';
}

void computeLPS(char pattern[], int lps[]) {
    int m = strlen(pattern);
    int len = 0;
    int i = 1;

    lps[0] = 0;

    while (i < m) {
        if (pattern[i] == pattern[len]) {
            len++;
            lps[i] = len;
            i++;
        } else {
            if (len != 0) {
                len = lps[len - 1];
            } else {
                lps[i] = 0;
                i++;
            }
        }
    }
}

void KMPsearch(char text[], char pattern[], int lps[]) {
    int n = strlen(text);
    int m = strlen(pattern);

    int i = 0; // Text index
    int j = 0; // Pattern index
    int found = 0;

    while (i < n) {
        if (text[i] == pattern[j]) {
            i++;
            j++;
        }

        if (j == m) {
            printf("Pattern found at index %d of the text\n", i - j);
            found = 1;
            j = lps[j - 1];
        } else if (i < n && text[i] != pattern[j]) {
            if (j != 0) {
                j = lps[j - 1];
            } else {
                i++;
            }
        }
    }

    if (!found) {
        printf("Pattern not found.\n");
    }
}

int main() {
    char text[MAX];
    char pattern[MAX];
    int lps[MAX];

    printf("Enter the text: ");
    fgets(text, MAX, stdin);
    removeNewline(text);

    printf("Enter the pattern: ");
    fgets(pattern, MAX, stdin);
    removeNewline(pattern);

    if (strlen(pattern) == 0) {
        printf("Pattern cannot be empty.\n");
        return 1;
    }

    computeLPS(pattern, lps);

    printf("\nPattern: %s\n", pattern);
    printf("LPS:     ");

    for (int i = 0; i < strlen(pattern); i++) {
        printf("%d ", lps[i]);
    }

    printf("\n\nSearching...\n");
    KMPsearch(text, pattern, lps);

    return 0;
}