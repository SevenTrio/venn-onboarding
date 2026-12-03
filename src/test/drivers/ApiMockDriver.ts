import { http, HttpResponse } from "msw";
import { server } from "../msw/server";

const apiUrl = "https://fe-hometask-api.qa.vault.tryvault.com";
type ResponseFactory = () => Response | Promise<Response>;

export class ApiMockDriver {
  private readonly corporationRequests: string[] = [];
  private readonly profileBodies: unknown[] = [];

  readonly given = {
    validateCorporationNumber: (number: string) => {
      const url = `${apiUrl}/corporation-number/${encodeURIComponent(number)}`;
      const respondWith = (response: ResponseFactory) =>
        server.use(
          http.get(url, ({ request }) => {
            this.corporationRequests.push(request.url);
            return response();
          }),
        );
      return {
        success: () =>
          respondWith(() =>
            HttpResponse.json({ valid: true, corporationNumber: number }),
          ),
        failure: ({ message }: { message: string }, status = 404) =>
          respondWith(() =>
            HttpResponse.json({ valid: false, message }, { status }),
          ),
        networkError: () => respondWith(() => HttpResponse.error()),
        respondWith,
      };
    },
    submitProfile: () => {
      const respondWith = (response: ResponseFactory) =>
        server.use(
          http.post(`${apiUrl}/profile-details`, async ({ request }) => {
            this.profileBodies.push(await request.json());
            return response();
          }),
        );
      return {
        success: () =>
          respondWith(() => new HttpResponse(null, { status: 200 })),
        failure: ({ message }: { message: string }) =>
          respondWith(() => HttpResponse.json({ message }, { status: 400 })),
        networkError: () => respondWith(() => HttpResponse.error()),
        respondWith,
      };
    },
  };

  readonly get = {
    corporationRequests: (): readonly string[] => this.corporationRequests,
    submittedProfiles: (): readonly unknown[] => this.profileBodies,
  };
}
